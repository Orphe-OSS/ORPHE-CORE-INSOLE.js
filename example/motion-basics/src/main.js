// Motion Sensor 101 — a guided, hands-on explanation of acceleration and angular velocity with an ORPHE CORE.
//
// Data flow:
//   ORPHE CORE (device.js)  ─┐
//   virtual CORE (simulator) ─┴→ MotionPipeline (signal.js) → frame → mission detector (missions.js)
//                                                              └→ 3D view (scene.js), waveforms (charts.js),
//                                                                 the lesson's meter (instruments.js)
//
// URL parameters: ?lang=ja|en  ?theme=dark|light  ?text=1.3 (text size)  ?demo=1 (start with the virtual CORE)
//                 ?step=a3  ?axes=-x,-y,z

import { DEFAULT_AXES, clamp, parseAxes } from './vec.js';
import { MotionPipeline, dominantAxis } from './signal.js';
import { STEPS, TARGETS, createContext, createDetector } from './missions.js';
import { SCRIPTS, SCRIPT_FOR_STEP, createSimulator } from './simulator.js';
import { AXIS_NAMES, createScene } from './scene.js';
import { THEMES, applyTheme } from './theme.js';
import { Recorder, WINDOW_S, createStripChart } from './charts.js';
import { INSTRUMENT_FOR_STEP, createInstrument } from './instruments.js';
import { bluetoothAvailable, createDevice } from './device.js';
import { createSound } from './sound.js';
import { SONIFY_FOR_STEP, motionVoices } from './sonify.js';
import { LANGS, translator } from './i18n.js';

const STORE_KEY = 'orphe-motion-basics-2'; // -2: the default axis mapping changed, drop mappings saved before
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}
function save() {
  try {
    // the mapping is stored only when someone chose one, so a corrected default reaches everybody else
    const axes = state.axes.spec === DEFAULT_AXES ? undefined : state.axes.spec;
    localStorage.setItem(STORE_KEY, JSON.stringify({
      lang: state.lang, theme: state.theme, text: state.textScale, sound: sound.enabled, motionSound: sound.motionEnabled, axes,
    }));
  } catch { /* private mode: settings simply do not persist */ }
}

const params = new URLSearchParams(location.search);
const saved = loadSaved();
const sound = createSound();
sound.enabled = saved.sound !== false;
sound.motionEnabled = saved.motionSound !== false;

/** Text sizes of the lesson card the A− / A+ control steps through. */
const TEXT_SCALES = [0.85, 1, 1.15, 1.3, 1.5, 1.75];
const nearestTextScale = (value) => {
  const wanted = Number(value);
  if (!(wanted > 0)) return null;
  return TEXT_SCALES.reduce((best, scale) => (Math.abs(scale - wanted) < Math.abs(best - wanted) ? scale : best), 1);
};

const state = {
  lang: [params.get('lang'), saved.lang].find((l) => LANGS.includes(l)) ?? (navigator.language?.startsWith('ja') ? 'ja' : 'en'),
  theme: [params.get('theme'), saved.theme].find((name) => THEMES.includes(name)) ?? 'dark',
  textScale: nearestTextScale(params.get('text')) ?? nearestTextScale(saved.text) ?? 1,
  axes: parseAxes(params.get('axes') ?? saved.axes ?? DEFAULT_AXES),
  stepIndex: 0,
  source: 'none', // none | core | demo
  conn: 'disconnected',
  notice: '', // an i18n key, so the message follows the language switch
  sceneMode: 'fused', // fused | acc | gyro
  exampleLeft: 0, // seconds of example playback still to show
  done: new Set(),
};
let t = translator(state.lang);
applyTheme(state.theme); // before anything is drawn
document.documentElement.style.setProperty('--ts', String(state.textScale));

// ── data: one "view" for what is being measured, one for the example playback ──────────────────────────
const makeView = () => ({
  pipeline: new MotionPipeline(),
  recorder: new Recorder(),
  frame: null,
  pose: null,
  headings: { fused: 0, acc: 0, gyro: 0 },
  align: true, // set the display heading from the next frame that has an attitude
});
const live = makeView();
const shown = makeView();
const ctx = createContext();
const detectors = new Map();
let detector = null;
let exampleDetector = null; // follows the example playback, so the lesson's meter shows what the example does
let instrument = () => {};
let demoSim = createSimulator({ axes: state.axes.spec });
let exampleSim = createSimulator({ axes: state.axes.spec, seed: 11 });

const scene = createScene($('[data-scene]'));
const charts = {
  acc: createStripChart($('[data-chart="acc"] canvas'), {
    channels: [0, 1, 2, 3], ranges: [2, 4, 8, 16], format: (v) => String(Math.round(v * 10) / 10), reference: 1, magnitudeLabel: '|a|',
  }),
  gyro: createStripChart($('[data-chart="gyro"] canvas'), {
    channels: [4, 5, 6, 7], ranges: [250, 500, 1000, 2000], format: (v) => String(Math.round(v)), magnitudeLabel: '|ω|',
  }),
};

const currentStep = () => STEPS[state.stepIndex];
const playingExample = () => state.exampleLeft > 0;
const activeView = () => (playingExample() ? shown : live);
const trim = (value) => String(Math.round(value * 10) / 10);

function resetView(view) {
  view.pipeline.reset();
  view.recorder.clear();
  view.frame = null;
  view.pose = null;
  view.align = true;
}

function alignHeading(view) {
  const frame = view.frame;
  if (!frame?.q) return;
  for (const [mode, q] of [['fused', frame.q], ['acc', frame.qAcc], ['gyro', frame.qGyro]]) {
    const heading = q ? scene.headingFor(q, state.axes) : null;
    if (heading !== null) view.headings[mode] = heading;
  }
}

function feed(view, acc, gyro, dt, pose) {
  const frame = view.pipeline.push(acc, gyro, dt);
  view.recorder.push(frame);
  view.frame = frame;
  view.pose = pose ?? null;
  if (view.align && frame.q) {
    alignHeading(view);
    view.align = false;
  }
  return frame;
}

/**
 * The data source changed (virtual ↔ real CORE): what the other one did must not count towards a mission.
 * Cleared steps stay cleared.
 */
function dropUnfinishedDetectors() {
  for (const [id, d] of detectors) if (!d.state.done) detectors.delete(id);
  const step = currentStep();
  if (step.mission && !detectors.has(step.id)) detectors.set(step.id, createDetector(step.mission, ctx));
  detector = step.mission ? detectors.get(step.id) : null;
}

function onLiveFrame(frame) {
  if (!detector || playingExample()) return;
  if (detector.update(frame).justDone) cleared();
}

function cleared() {
  const step = currentStep();
  state.done.add(step.id);
  sound.chime();
  // the device is lying flat with its logo readable: a good moment to line the drawing up with it
  if (step.id === 'a1') alignHeading(live);
  renderSteps();
  renderMission();
}

// ── the real device ──────────────────────────────────────────────────────────────────────────────────
let lastTimestamp;
let warnedLowRes = false;
const device = createDevice({
  onSample({ acc, gyro, timestamp }) {
    if (state.source !== 'core') return;
    let dt;
    if (timestamp === undefined) {
      // older 50 Hz format without per-sample time: fall back to the measured sample rate
      dt = 1 / clamp(device.rate || 50, 20, 250);
      if (!warnedLowRes) {
        warnedLowRes = true;
        setNotice('conn.lowres');
      }
    } else {
      dt = lastTimestamp === undefined ? 0.005 : (timestamp - lastTimestamp) / 1000;
      if (!(dt > 0)) dt = 0.005; // two frames stamped with the same millisecond, or the clock wrapped at midnight
      lastTimestamp = timestamp;
    }
    onLiveFrame(feed(live, acc, gyro, dt));
  },
  onState(next, detail) {
    state.conn = next;
    if (next === 'connecting') {
      setNotice('');
    } else if (next === 'connected') {
      const range = device.range;
      ctx.accRange = range.acc;
      ctx.gyroRange = range.gyro;
      if (state.source !== 'core') {
        // first connection (a reconnect keeps the picture): the virtual CORE, if it was running, steps aside
        resetView(live);
        state.source = 'core';
        dropUnfinishedDetectors();
      }
      lastTimestamp = undefined;
      warnedLowRes = false;
      setNotice('');
      renderLesson();
    } else if (next === 'disconnected') {
      if (state.source === 'core') {
        state.source = 'none';
        resetView(live); // no frozen last reading on screen
      }
      if (detail === 'failed') setNotice('conn.failed');
    }
    renderConnection();
  },
});

async function connect() {
  sound.unlock();
  stopExample();
  // a running demo keeps going until the CORE is really connected: closing the chooser changes nothing
  await device.connect();
}

function startDemo() {
  sound.unlock();
  if (state.source === 'core') device.disconnect();
  state.source = 'demo';
  ctx.accRange = 16;
  ctx.gyroRange = 2000;
  resetView(live);
  dropUnfinishedDetectors();
  demoSim.setScript(SCRIPT_FOR_STEP[currentStep().id]);
  setNotice('');
  renderConnection();
  renderLesson();
}

function stopDemo() {
  if (state.source !== 'demo') return;
  state.source = 'none';
  resetView(live);
  renderConnection();
}

function startExample() {
  resetView(shown);
  const script = SCRIPT_FOR_STEP[currentStep().id];
  exampleSim.setScript(script);
  state.exampleLeft = SCRIPTS[script].period + 0.2;
  // a copy of the context: what the example does must not leak into the user's own progress
  exampleDetector = createDetector(currentStep().mission, { ...ctx });
  renderNav();
}

function stopExample() {
  state.exampleLeft = 0;
  renderNav();
}

// ── lessons ──────────────────────────────────────────────────────────────────────────────────────────
function stepVars(step) {
  if (step.id === 'a3') return { target: trim(Math.min(TARGETS.shakeG, ctx.accRange * 0.9)) };
  if (step.id === 'b4') {
    const target = Math.min(TARGETS.spinDps, ctx.gyroRange * 0.9);
    return { target: trim(target), turns: trim(target / 360), range: ctx.gyroRange };
  }
  return {};
}

function openStep(index) {
  state.stepIndex = clamp(index, 0, STEPS.length - 1);
  const step = currentStep();
  stopExample();
  state.sceneMode = 'fused';
  if (step.mission && !detectors.has(step.id)) detectors.set(step.id, createDetector(step.mission, ctx));
  detector = step.mission ? detectors.get(step.id) : null;
  if (state.source === 'demo') {
    demoSim.setScript(SCRIPT_FOR_STEP[step.id]);
    live.align = true;
  }
  history.replaceState(null, '', `#${step.id}`);
  renderLesson();
  renderSteps();
}

function restart() {
  detectors.clear();
  state.done.clear();
  ctx.restAxis = null;
  openStep(0);
}

function setSceneMode(mode) {
  state.sceneMode = mode;
  if (mode === 'gyro') {
    // start the gyro-only estimate from the truth, so what follows is purely its own drift
    live.pipeline.resetGyroOnly();
    live.headings.gyro = live.headings.fused;
  } else if (mode === 'acc' && live.frame?.qAcc) {
    live.headings.acc = scene.headingFor(live.frame.qAcc, state.axes) ?? live.headings.acc;
  }
  if (detector?.mission === 'fusion') {
    const before = detector.state.done;
    if (detector.visit(mode).done && !before) cleared();
  }
  sound.tick();
}

// ── rendering: text and controls (only when something changes) ───────────────────────────────────────
function applyStaticText() {
  document.documentElement.lang = state.lang;
  document.title = `${t('page.title')} — ORPHE CORE`;
  for (const node of $$('[data-t]')) node.textContent = t(node.dataset.t);
  $('[data-lang]').textContent = t('ui.lang');
  $('[data-sound]').textContent = t(sound.enabled ? 'ui.sound.on' : 'ui.sound.off');
  const motionButton = $('[data-motion-sound]');
  motionButton.textContent = t(sound.motionEnabled ? 'ui.motion.on' : 'ui.motion.off');
  motionButton.title = t('ui.motion.title');
  $('[data-text-size]').setAttribute('aria-label', t('ui.text'));
  for (const [selector, key] of [['[data-text-smaller]', 'ui.text.smaller'], ['[data-text-larger]', 'ui.text.larger']]) {
    $(selector).title = t(key);
    $(selector).setAttribute('aria-label', t(key));
  }
  renderTextSize();
  $('[data-theme-toggle]').textContent = t(state.theme === 'dark' ? 'ui.theme.light' : 'ui.theme.dark');
  $('[data-heading]').textContent = t('ui.heading');
  $('[data-settings-open]').title = t('ui.settings');
  $('[data-settings-open]').setAttribute('aria-label', t('ui.settings'));
  $('[data-steps]').setAttribute('aria-label', t('ui.steps'));
  for (const name of Object.keys(charts)) {
    const root = $(`[data-chart="${name}"]`);
    const legend = $('[data-legend]', root);
    legend.replaceChildren();
    [...AXIS_NAMES, t('chart.mag')].forEach((label, i) => {
      const key = document.createElement('span');
      key.className = 'key';
      const swatch = document.createElement('i');
      swatch.style.background = i < 3 ? `var(--axis-${'xyz'[i]})` : 'var(--ink)';
      const value = document.createElement('b');
      value.textContent = '–';
      key.append(swatch, label, value);
      legend.append(key);
    });
    $('[data-window]', root).textContent = t('chart.window', { s: WINDOW_S });
  }
}

function renderTextSize() {
  const index = TEXT_SCALES.indexOf(state.textScale);
  $('[data-text-value]').textContent = `${Math.round(state.textScale * 100)}%`;
  // aria-disabled, not disabled: the button keeps keyboard focus when the end of the range is reached
  $('[data-text-smaller]').setAttribute('aria-disabled', String(index <= 0));
  $('[data-text-larger]').setAttribute('aria-disabled', String(index >= TEXT_SCALES.length - 1));
}

function stepTextSize(direction) {
  const index = clamp(TEXT_SCALES.indexOf(state.textScale) + direction, 0, TEXT_SCALES.length - 1);
  if (TEXT_SCALES[index] === state.textScale) return;
  state.textScale = TEXT_SCALES[index];
  document.documentElement.style.setProperty('--ts', String(state.textScale));
  save();
  renderTextSize();
  renderLesson(); // the meter's plot draws its labels at the new size
  sound.tick();
}

/** The step dots are built once and then only updated, so keyboard focus stays where it is. */
const stepDots = [];
function buildSteps() {
  const nav = $('[data-steps]');
  let group = null;
  let part = null;
  let n = 0;
  STEPS.forEach((step, index) => {
    if (step.part !== part) {
      part = step.part;
      n = 0;
      group = document.createElement('div');
      group.className = `step-group part-${part}`;
      const label = document.createElement('span');
      label.className = 'step-group-label';
      label.dataset.partLabel = part;
      group.append(label);
      nav.append(group);
    }
    n += 1;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'step-dot';
    button.addEventListener('click', () => {
      sound.tick();
      openStep(index);
    });
    group.append(button);
    stepDots.push({ button, step, number: step.part === 'intro' ? '•' : String(n) });
  });
}

function renderSteps() {
  for (const label of $$('[data-part-label]')) label.textContent = t(`part.${label.dataset.partLabel}`);
  stepDots.forEach(({ button, step, number }, index) => {
    const done = state.done.has(step.id);
    const current = index === state.stepIndex;
    const title = t(`${step.id}.title`);
    button.textContent = done ? '✓' : number;
    button.title = title;
    button.setAttribute('aria-label', `${t(`part.${step.part}`)}${number === '•' ? '' : ` ${number}`}: ${title}${done ? ` (${t('label.cleared')})` : ''}`);
    button.classList.toggle('current', current);
    button.classList.toggle('done', done);
    if (current) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
}

function renderLesson() {
  const step = currentStep();
  const vars = stepVars(step);
  const inPart = STEPS.filter((s) => s.part === step.part);
  document.body.dataset.section = step.part;
  $('[data-part]').textContent = t(`part.${step.part}`);
  $('[data-count]').textContent = inPart.length > 1 ? `${inPart.indexOf(step) + 1} / ${inPart.length}` : '';
  const challenge = $('[data-challenge]');
  challenge.hidden = !step.challenge;
  challenge.textContent = t('label.challenge');
  $('[data-title]').textContent = t(`${step.id}.title`, vars);
  // lesson text is authored in i18n.js (it carries <b> emphasis); nothing user-supplied reaches innerHTML
  $('[data-body]').innerHTML = t(`${step.id}.body`, vars).map((p) => `<p>${p}</p>`).join('');
  const caution = $('[data-caution]');
  caution.hidden = !step.challenge || step.id !== 'a5';
  if (!caution.hidden) caution.textContent = `${t('label.caution')}: ${t('a5.caution')}`;
  $('[data-connect-box]').hidden = state.source !== 'none'; // every step needs a CORE, real or virtual
  $('[data-mission]').hidden = !step.mission;
  if (step.mission) $('[data-mission-text]').textContent = t(`${step.id}.mission`, vars);
  renderSoundHint();
  instrument = createInstrument(INSTRUMENT_FOR_STEP[step.id], $('[data-instrument]'), t, ctx, {
    onMode: setSceneMode,
    onAction: (what) => {
      sound.tick();
      detector?.visit(what);
    },
  });
  for (const chart of $$('[data-chart]')) {
    chart.classList.toggle('dim', (step.part === 'acc' && chart.dataset.chart === 'gyro') || (step.part === 'gyro' && chart.dataset.chart === 'acc'));
  }
  renderMission();
  renderNav();
}

/** One line under the mission that says what the motion sound means on this step. */
function renderSoundHint() {
  const profile = SONIFY_FOR_STEP[currentStep().id];
  const hint = $('[data-sound-hint]');
  hint.hidden = !sound.motionEnabled || !currentStep().mission || profile === 'none';
  hint.textContent = hint.hidden ? '' : t(`sound.hint.${profile}`);
}

function renderMission() {
  const step = currentStep();
  const done = state.done.has(step.id);
  $('[data-mission]').classList.toggle('cleared', done);
  $('[data-mission-label]').textContent = t(done ? 'label.cleared' : 'label.mission');
  const learned = $('[data-learned]');
  learned.hidden = !done;
  if (done) $('[data-learned-text]').textContent = t(`${step.id}.learned`, stepVars(step));
  $('[data-next]').classList.toggle('pulse', done);
}

function renderNav() {
  const last = state.stepIndex === STEPS.length - 1;
  $('[data-prev]').textContent = t('ui.prev');
  $('[data-prev]').disabled = state.stepIndex === 0;
  $('[data-next]').textContent = t(last ? 'ui.finish' : 'ui.next');
  const example = $('[data-example]');
  // with the demo running, the virtual CORE already performs the motion
  example.hidden = state.source !== 'core' || !currentStep().mission || currentStep().mission === 'fusion';
  example.textContent = t(playingExample() ? 'ui.example.stop' : 'ui.example');
}

/** @param {string} key an i18n key, or '' to clear */
function setNotice(key) {
  state.notice = key;
  const node = $('[data-notice]');
  node.hidden = !key;
  node.textContent = key ? t(key) : '';
}

function renderConnection() {
  const supported = bluetoothAvailable();
  const busy = state.conn === 'connecting';
  const label =
    state.source === 'demo' ? t('conn.demo')
      : state.conn === 'connected' ? `${t('conn.connected')}${device.name ? ` · ${device.name}` : ''}`
        : state.conn === 'connecting' ? t('conn.connecting')
          : state.conn === 'reconnecting' ? t('conn.reconnecting')
            : t('conn.none');
  $('[data-conn-label]').textContent = label;
  $('[data-conn]').dataset.state = state.source === 'demo' ? 'demo' : state.conn;
  for (const button of $$('[data-connect]')) {
    button.textContent = t(state.source === 'core' || state.conn === 'reconnecting' ? 'ui.disconnect' : 'ui.connect');
    button.disabled = busy || !supported;
    button.classList.toggle('primary', state.source !== 'core');
  }
  for (const button of $$('[data-demo]')) {
    button.textContent = t(state.source === 'demo' ? 'ui.demo.stop' : 'ui.demo');
    button.hidden = state.source === 'core';
  }
  if (!supported && !state.notice) setNotice('conn.unsupported');
  $('[data-connect-box]').hidden = state.source !== 'none';
  renderNav();
}

// ── settings: how the sensor sits in the case ────────────────────────────────────────────────────────
function buildAxesOptions() {
  const select = $('[data-axes]');
  const names = ['x', 'y', 'z'];
  for (const perm of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
    for (let bits = 0; bits < 8; bits++) {
      const spec = perm.map((axis, k) => `${bits & (1 << k) ? '-' : ''}${names[axis]}`).join(',');
      if (parseAxes(spec).spec !== spec) continue; // left-handed
      const option = document.createElement('option');
      option.value = spec;
      option.textContent = spec.replaceAll(',', ', ').replaceAll('-', '−') + (spec === DEFAULT_AXES ? '  ★' : '');
      select.append(option);
    }
  }
  select.value = state.axes.spec;
  select.addEventListener('change', () => {
    state.axes = parseAxes(select.value);
    const script = SCRIPT_FOR_STEP[currentStep().id];
    demoSim = createSimulator({ axes: state.axes.spec });
    demoSim.setScript(script);
    exampleSim = createSimulator({ axes: state.axes.spec, seed: 11 });
    if (state.source === 'demo') resetView(live);
    else alignHeading(live);
    save();
  });
}

// ── wiring ───────────────────────────────────────────────────────────────────────────────────────────
for (const button of $$('[data-connect]')) {
  button.addEventListener('click', () => {
    if (state.source === 'core' || state.conn === 'reconnecting') device.disconnect();
    else void connect();
  });
}
for (const button of $$('[data-demo]')) {
  button.addEventListener('click', () => (state.source === 'demo' ? stopDemo() : startDemo()));
}
$('[data-next]').addEventListener('click', () => {
  sound.tick();
  if (state.stepIndex === STEPS.length - 1) restart();
  else openStep(state.stepIndex + 1);
});
$('[data-prev]').addEventListener('click', () => {
  sound.tick();
  openStep(state.stepIndex - 1);
});
$('[data-example]').addEventListener('click', () => (playingExample() ? stopExample() : startExample()));
$('[data-heading]').addEventListener('click', () => alignHeading(activeView()));
$('[data-lang]').addEventListener('click', () => {
  state.lang = LANGS[(LANGS.indexOf(state.lang) + 1) % LANGS.length];
  t = translator(state.lang);
  save();
  applyStaticText();
  renderSteps();
  renderLesson();
  setNotice(state.notice);
  renderConnection();
});
$('[data-theme-toggle]').addEventListener('click', () => {
  state.theme = applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  save();
  applyStaticText();
  renderLesson(); // rebuilds the lesson's meter, whose plot is drawn in theme colours
  sound.tick();
});
$('[data-sound]').addEventListener('click', () => {
  sound.enabled = !sound.enabled;
  save();
  applyStaticText();
  sound.tick();
});
$('[data-motion-sound]').addEventListener('click', () => {
  sound.motionEnabled = !sound.motionEnabled;
  save();
  applyStaticText();
  renderSoundHint();
  sound.tick();
});
$('[data-text-smaller]').addEventListener('click', () => stepTextSize(-1));
$('[data-text-larger]').addEventListener('click', () => stepTextSize(1));
// any click or key press allows audio, so the motion sound works without pressing a particular button first
for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, () => sound.unlock(), { capture: true, passive: true });
$('[data-settings-open]').addEventListener('click', () => $('[data-settings]').showModal());
window.addEventListener('keydown', (event) => {
  if ($('[data-settings]').open || event.metaKey || event.ctrlKey || event.altKey) return;
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(event.target?.tagName)) return;
  if (event.key === 'ArrowRight' && state.stepIndex < STEPS.length - 1) openStep(state.stepIndex + 1);
  if (event.key === 'ArrowLeft' && state.stepIndex > 0) openStep(state.stepIndex - 1);
});

// ── the animation loop: advance the virtual devices, then draw everything from the newest frame ──────
let lastNow = performance.now();
let lastSlow = 0;
let wasExample = false;
let hover = 0; // how far the drawing floats above the desk [mm]: it settles when the device rests
const debt = { demo: 0, example: 0 };
let heardFrame = null; // the frame the motion sound last followed, and when it arrived:
let heardAt = 0; // a stalled connection must not leave a tone hanging

/** Feeds as many simulated samples as the elapsed time calls for (`seconds` is already capped, so a
 *  tab that was in the background does not replay the gap). */
function pump(view, sim, key, seconds, onFrame) {
  debt[key] += seconds * sim.rate;
  let n = Math.floor(debt[key]);
  debt[key] -= n;
  while (n-- > 0) {
    const sample = sim.next();
    const frame = feed(view, sample.acc, sample.gyro, sample.dt, sample.pose);
    onFrame?.(frame);
  }
}

const SHOW = {
  intro: { axes: true, acc: true, rings: true },
  acc: { axes: true, acc: true, up: true },
  a4: { axes: true, lin: true, up: true },
  gyro: { axes: true, rings: true },
  c1: { axes: true, up: true },
  c2: { axes: true },
  c3: { axes: true, lin: true, up: true },
  both: { axes: true, acc: true, rings: true },
};

function frame(now) {
  requestAnimationFrame(frame); // first, so one bad frame cannot stop the page
  const seconds = clamp((now - lastNow) / 1000, 0, 0.25);
  lastNow = now;
  const example = playingExample();
  if (state.source === 'demo') pump(live, demoSim, 'demo', seconds, onLiveFrame);
  if (example) {
    pump(shown, exampleSim, 'example', seconds, (f) => exampleDetector?.update(f));
    state.exampleLeft -= seconds; // playback time, not wall-clock: a stalled tab does not cut it short
  }
  if (wasExample !== example) {
    wasExample = example;
    renderNav();
  }
  const slow = now - lastSlow >= 100;
  if (slow) lastSlow = now;

  const step = currentStep();
  const view = activeView();
  const f = view.frame;
  const mode = example ? 'fused' : state.sceneMode;
  const q = !f ? null : mode === 'acc' ? f.qAcc : mode === 'gyro' ? f.qGyro : f.q;
  const mission = (example ? exampleDetector?.state : detector?.state) ?? null;
  const turned = step.mission === 'quat' && mode === 'fused' ? mission?.info : null;
  const lifted = f && !f.still && state.source !== 'demo' && !example ? 14 : 0;
  hover += (lifted - hover) * (1 - Math.exp(-seconds / 0.18));
  scene.render({
    q,
    hover,
    axes: state.axes,
    heading: view.headings[mode],
    acc: f?.acc ?? null,
    gyro: f?.gyro ?? null,
    lin: f?.lin ?? null,
    offset: view.pose?.p ?? null,
    ghost: turned?.ref ?? null,
    rotation: turned?.axis && turned.angle > 3 ? { axis: turned.axis, angle: turned.angle } : null,
    show: SHOW[step.id] ?? SHOW[step.part],
    labels: { up: t('scene.up') },
  });

  if (f !== heardFrame) {
    heardFrame = f;
    heardAt = now;
  }
  sound.motion(f && now - heardAt < 400 ? motionVoices(SONIFY_FOR_STEP[step.id], f, mission?.info ?? null) : null);

  if (f) {
    charts.acc.render(view.recorder, f.t, { referenceLabel: t('chart.onegee'), emphasis: step.part === 'acc' && f.accMag < 1.3 ? dominantAxis(f.acc) : -1 });
    charts.gyro.render(view.recorder, f.t, {});
  }
  instrument({ frame: f, mission, t, slow, hz: state.source === 'core' ? device.rate : state.source === 'demo' ? demoSim.rate : 0, mode: state.sceneMode });

  if (detector && !example) $('[data-mission-fill]').style.width = `${detector.state.progress * 100}%`;

  if (slow) {
    const values = f ? [[...f.acc, f.accMag], [...f.gyro, f.gyroRawMag]] : null;
    ['acc', 'gyro'].forEach((name, c) => {
      const root = $(`[data-chart="${name}"]`);
      $$('.key b', root).forEach((node, i) => {
        if (!values) node.textContent = '–';
        else if (name === 'acc') node.textContent = (i < 3 && values[c][i] >= 0 ? '+' : '') + values[c][i].toFixed(2);
        else node.textContent = (i < 3 && values[c][i] >= 0 ? '+' : '') + Math.round(values[c][i]);
      });
      $('[data-range]', root).textContent = t('chart.range', { v: charts[name].range, unit: t(`chart.${name}.unit`) });
    });
    const banner = $('[data-banner]');
    const text = example ? t('banner.example') : state.source === 'demo' ? t('banner.demo') : state.source === 'none' ? t('banner.waiting') : '';
    banner.hidden = !text;
    banner.textContent = text;
    banner.dataset.kind = example ? 'example' : state.source;
    const modeChip = $('[data-scene-mode]');
    modeChip.hidden = step.id !== 'c1' || example;
    modeChip.textContent = t(`scene.mode.${state.sceneMode}`);
    if (state.source === 'core') {
      const hz = device.rate ? ` · ${Math.round(device.rate)} Hz` : '';
      $('[data-conn-label]').textContent = `${t(state.conn === 'reconnecting' ? 'conn.reconnecting' : 'conn.connected')}${device.name ? ` · ${device.name}` : ''}${hz}`;
    }
    if ($('[data-settings]').open) {
      const live1 = live.frame;
      const axis = live1 ? dominantAxis(live1.up) : -1;
      $('[data-axes-live]').textContent = axis >= 0 && Math.abs(live1.up[axis]) > 0.85 ? `↑ ${live1.up[axis] > 0 ? '+' : '−'}${AXIS_NAMES[axis]}` : '';
    }
  }
}

// ── start ────────────────────────────────────────────────────────────────────────────────────────────
buildAxesOptions();
buildSteps();
applyStaticText();
renderConnection();
const wanted = params.get('step') ?? location.hash.slice(1);
openStep(Math.max(0, STEPS.findIndex((s) => s.id === wanted)));
if (params.get('demo') === '1') startDemo();
requestAnimationFrame(frame);

// for the screenshot / end-to-end tooling
window.__motionBasics = { state, live, shown, openStep, startDemo, startExample, setSceneMode, steps: STEPS };
