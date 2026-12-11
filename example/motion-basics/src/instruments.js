// The meter shown inside each lesson: bars, peak scales, the angle dial and so on.
// Every instrument is built once when its step opens and then fed the newest frame on each animation frame.
//
// update(view): view = { frame, mission, t, slow }  — frame: MotionPipeline frame (or null), mission: detector
// state (or null), t: translator, slow: true about ten times a second (numbers are only rewritten then, so
// they stay readable).

import { clamp } from './vec.js';
import { axisTiltDeg, dominantAxis } from './signal.js';
import { TARGETS } from './missions.js';
import { AXIS_NAMES } from './scene.js';
import { palette } from './theme.js';

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const signed = (value, digits) => `${value >= 0 ? '+' : '−'}${Math.abs(value).toFixed(digits)}`;

function readout(label, unit) {
  const root = el('div', 'readout');
  root.append(el('span', 'readout-label', label));
  const value = el('span', 'readout-value', '–');
  root.append(value, el('span', 'readout-unit', unit));
  const sub = el('span', 'readout-sub');
  root.append(sub);
  return { root, value, sub };
}

/** Three bars growing left/right from zero, one per sensor axis. */
function axisBars(fullScale, digits, withChecks) {
  const root = el('div', 'bars');
  const rows = [0, 1, 2].map((i) => {
    const row = el('div', 'bar-row');
    const chip = el('span', `axis-chip axis-${i}`, AXIS_NAMES[i]);
    const track = el('div', 'bar-track');
    const fill = el('div', `bar-fill axis-${i}`);
    track.append(fill, el('div', 'bar-zero'));
    const value = el('span', 'bar-value', '–');
    row.append(chip, track, value);
    const check = withChecks ? el('span', 'bar-check', '✓') : null;
    if (check) row.append(check);
    root.append(row);
    return { row, fill, value, check };
  });
  return {
    root,
    set(values, slow) {
      rows.forEach((r, i) => {
        const share = clamp(Math.abs(values[i]) / fullScale) * 50;
        r.fill.style.width = `${share}%`;
        r.fill.style.left = values[i] >= 0 ? '50%' : `${50 - share}%`;
        if (slow) r.value.textContent = signed(values[i], digits);
      });
    },
    check(flags, active) {
      rows.forEach((r, i) => {
        r.row.classList.toggle('checked', Boolean(flags[i]));
        r.row.classList.toggle('active', active === i);
      });
    },
  };
}

/** A 0 … max track with the live value, the best value so far, the target and a few everyday reference points. */
function peakScale(max, unit, target, references, t) {
  const root = el('div', 'scale');
  const track = el('div', 'scale-track');
  const fill = el('div', 'scale-fill');
  const peak = el('div', 'scale-peak');
  track.append(fill, peak);
  const marks = el('div', 'scale-marks');
  const mark = (value, text, className) => {
    const node = el('div', `scale-mark ${className}`);
    node.style.left = `${clamp(value / max) * 100}%`;
    node.append(el('i'), el('span', '', text));
    marks.append(node);
  };
  for (const ref of references) mark(ref.value, `${ref.label} ${ref.value} ${unit}`, 'ref');
  mark(target, `${t('inst.target')} ${target} ${unit}`, 'target');
  root.append(track, marks);
  return {
    root,
    set(now, best) {
      fill.style.width = `${clamp(now / max) * 100}%`;
      peak.style.left = `${clamp(best / max) * 100}%`;
    },
  };
}

const BUILDERS = {
  /** Intro: the six numbers, live. */
  six(root, t) {
    const grid = el('div', 'six');
    const make = (title, unit, className) => {
      const card = el('div', `six-card ${className}`);
      card.append(el('h4', '', title), el('span', 'six-unit', unit));
      const values = [0, 1, 2].map((i) => {
        const row = el('div', 'six-row');
        row.append(el('span', `axis-chip axis-${i}`, AXIS_NAMES[i]));
        const value = el('span', 'six-value', '–');
        row.append(value);
        card.append(row);
        return value;
      });
      grid.append(card);
      return values;
    };
    const acc = make(t('inst.six.acc'), t('chart.acc.unit'), 'acc');
    const gyro = make(t('inst.six.gyro'), t('chart.gyro.unit'), 'gyro');
    const rate = el('p', 'inst-note');
    root.append(grid, rate);
    return ({ frame, slow, hz }) => {
      if (!slow) return;
      for (let i = 0; i < 3; i++) {
        acc[i].textContent = frame ? signed(frame.acc[i], 2) : '–';
        gyro[i].textContent = frame ? signed(frame.gyro[i], 0) : '–';
      }
      rate.textContent = hz ? t('inst.six.rate', { hz: Math.round(hz) }) : '';
    };
  },

  accBars(root, t) {
    const total = readout(t('inst.magnitude'), t('chart.acc.unit'));
    const bars = axisBars(1.5, 2, false);
    const note = el('p', 'inst-note');
    root.append(total.root, bars.root, note);
    return ({ frame, slow }) => {
      if (!frame) return;
      bars.set(frame.acc, slow);
      if (!slow) return;
      total.value.textContent = frame.accMag.toFixed(2);
      const axis = dominantAxis(frame.acc);
      const calm = Math.abs(frame.accMag - 1) < 0.15;
      if (calm && Math.abs(frame.acc[axis]) > 0.9) note.textContent = t('inst.axisUp', { axis: AXIS_NAMES[axis] });
      else if (calm) note.textContent = `${t('inst.axisNone')}（${t('inst.tilt', { axis: AXIS_NAMES[2], deg: Math.round(axisTiltDeg(frame, 2)) })}）`;
      else note.textContent = '';
    };
  },

  accPeak(root, t, ctx) {
    const target = Math.min(TARGETS.shakeG, ctx.accRange * 0.9);
    const best = readout(t('inst.peak'), t('chart.acc.unit'));
    best.root.classList.add('big');
    const scaleBar = peakScale(6, 'G', target, [{ value: 1, label: t('inst.ref.gravity') }, { value: 4, label: t('inst.ref.coaster') }], t);
    root.append(best.root, scaleBar.root);
    return ({ frame, mission, slow }) => {
      if (!frame || !mission) return;
      scaleBar.set(frame.accMag, mission.info.peak ?? 0);
      if (!slow) return;
      best.value.textContent = (mission.info.peak ?? 0).toFixed(2);
      best.sub.textContent = `${t('inst.now')} ${frame.accMag.toFixed(2)} G`;
    };
  },

  slide(root, t) {
    const chips = el('div', 'phases');
    const phase = ['push', 'cruise', 'brake'].map((name) => {
      const chip = el('span', 'phase', t(`inst.slide.${name}`));
      chips.append(chip);
      return chip;
    });
    chips.children[0].after(el('span', 'phase-arrow', '→'));
    chips.children[2].after(el('span', 'phase-arrow', '→'));
    const label = el('p', 'inst-note', t('inst.slide.along'));
    const track = el('div', 'bar-track wide');
    const fill = el('div', 'bar-fill lin');
    track.append(fill, el('div', 'bar-zero'));
    const value = el('p', 'inst-value', '–');
    root.append(chips, label, track, value);
    let cruised = false;
    return ({ frame, mission, slow }) => {
      if (!frame || !mission) return;
      const { phase: now, along } = mission.info;
      if (now === 'idle') cruised = false;
      if (now === 'push' && Math.abs(along) < 0.08) cruised = true;
      phase[0].classList.toggle('on', now !== 'idle');
      phase[1].classList.toggle('on', (now === 'push' && cruised) || now === 'brake' || now === 'done');
      phase[2].classList.toggle('on', now === 'brake' || now === 'done');
      // before a direction is known, show the size of the level acceleration
      const shown = now === 'idle' || now === 'done' ? Math.hypot(frame.linW[0], frame.linW[1]) : along;
      const share = clamp(Math.abs(shown) / 0.8) * 50;
      fill.style.width = `${share}%`;
      fill.style.left = shown >= 0 ? '50%' : `${50 - share}%`;
      if (slow) value.textContent = `${signed(shown, 2)} G`;
    };
  },

  toss(root, t) {
    const flash = el('div', 'flash', t('inst.falling'));
    const tiles = el('div', 'tiles');
    const tile = (label, unit) => {
      const node = el('div', 'tile');
      const value = el('b', '', '–');
      node.append(el('span', '', label), value, el('i', '', unit));
      tiles.append(node);
      return value;
    };
    const air = tile(t('inst.air'), 's');
    const height = tile(t('inst.height'), 'cm');
    const now = el('p', 'inst-note');
    root.append(flash, tiles, now);
    return ({ frame, mission, slow }) => {
      if (!frame || !mission) return;
      flash.classList.toggle('on', Boolean(mission.info.falling));
      if (!slow) return;
      const best = mission.info.airTime ?? 0;
      air.textContent = best > 0 ? best.toFixed(2) : '–';
      height.textContent = best > 0 ? Math.round(mission.info.height * 100) : '–';
      now.textContent = `${t('inst.now')} ${frame.accMag.toFixed(2)} G`;
    };
  },

  gyroBars(root, t, ctx, options = {}) {
    const total = readout(t('inst.magnitude'), t('chart.gyro.unit'));
    const bars = axisBars(400, 0, Boolean(options.checks));
    root.append(total.root, bars.root);
    return ({ frame, mission, slow }) => {
      if (!frame) return;
      bars.set(frame.gyro, slow);
      if (options.checks && mission) bars.check(mission.info.checked ?? [], mission.info.active ?? -1);
      if (slow) total.value.textContent = frame.gyroRawMag.toFixed(frame.gyroRawMag < 10 ? 1 : 0);
    };
  },

  gyroChecks(root, t, ctx) {
    return BUILDERS.gyroBars(root, t, ctx, { checks: true });
  },

  /** The dial: the angle is the angular velocity added up since the turn began. */
  turn(root, t) {
    const wrap = el('div', 'dial');
    const R = 62;
    const arc = (from, to) => {
      const p = (deg) => [80 + R * Math.sin((deg * Math.PI) / 180), 80 - R * Math.cos((deg * Math.PI) / 180)];
      const [x0, y0] = p(from);
      const [x1, y1] = p(to);
      return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
    };
    const lo = TARGETS.turnDeg - TARGETS.turnToleranceDeg;
    const hi = TARGETS.turnDeg + TARGETS.turnToleranceDeg;
    wrap.innerHTML = `
      <svg viewBox="0 0 160 160" aria-hidden="true">
        <circle cx="80" cy="80" r="${R}" class="dial-track"/>
        <path d="${arc(lo, hi)}" class="dial-target"/>
        <path d="" class="dial-value"/>
        <line x1="80" y1="80" x2="80" y2="${80 - R}" class="dial-needle"/>
        <circle cx="80" cy="80" r="4" class="dial-hub"/>
        <text x="80" y="12" class="dial-tick">0°</text>
        <text x="152" y="84" class="dial-tick">90°</text>
        <text x="80" y="157" class="dial-tick">180°</text>
      </svg>`;
    const valuePath = wrap.querySelector('.dial-value');
    const needle = wrap.querySelector('.dial-needle');
    const side = el('div', 'dial-side');
    const angle = readout(t('inst.turn.angle'), '°');
    angle.root.classList.add('big');
    const rate = readout(t('inst.turn.rate'), t('chart.gyro.unit'));
    const note = el('p', 'inst-note', t('inst.turn.hint'));
    side.append(angle.root, rate.root, note);
    const row = el('div', 'dial-row');
    row.append(wrap, side);
    root.append(row);
    return ({ frame, mission, slow }) => {
      if (!frame || !mission) return;
      const deg = mission.info.angle ?? 0;
      const shown = clamp(deg, 0, 359.9);
      valuePath.setAttribute('d', shown > 0.5 ? arc(0, shown) : '');
      needle.setAttribute('transform', `rotate(${shown.toFixed(1)} 80 80)`);
      wrap.classList.toggle('hit', Boolean(mission.info.hit) && mission.info.state === 'stopped');
      if (!slow) return;
      angle.value.textContent = Math.round(deg);
      rate.value.textContent = Math.round(frame.gyroMag);
      const missed = mission.info.state === 'stopped' && !mission.info.hit && !mission.done;
      note.textContent = missed ? t('inst.turn.miss', { deg: Math.round(deg) }) : t('inst.turn.hint');
      note.classList.toggle('warn', missed);
    };
  },

  gyroPeak(root, t, ctx) {
    const target = Math.min(TARGETS.spinDps, ctx.gyroRange * 0.9);
    const best = readout(t('inst.peak'), t('chart.gyro.unit'));
    best.root.classList.add('big');
    const scaleBar = peakScale(1600, '°/s', target, [{ value: 200, label: t('inst.ref.record') }], t);
    root.append(best.root, scaleBar.root);
    return ({ frame, mission, slow }) => {
      if (!frame || !mission) return;
      const peak = mission.info.peak ?? 0;
      scaleBar.set(frame.gyroMag, peak);
      if (!slow) return;
      best.value.textContent = Math.round(peak);
      best.sub.textContent = t('inst.spin.rps', { n: (peak / 360).toFixed(1) });
    };
  },

  /** Three buttons that choose which estimate drives the drawing of the CORE. */
  fusion(root, t, ctx, options) {
    root.append(el('p', 'inst-note', t('inst.fusion.pick')));
    const group = el('div', 'segmented');
    const buttons = ['acc', 'gyro', 'fused'].map((mode) => {
      const button = el('button', `seg seg-${mode}`, t(`scene.mode.${mode}`));
      button.type = 'button';
      button.addEventListener('click', () => options.onMode(mode));
      group.append(button);
      return { mode, button };
    });
    root.append(group);
    return ({ mission, mode }) => {
      for (const b of buttons) {
        b.button.classList.toggle('selected', b.mode === mode);
        b.button.classList.toggle('seen', Boolean(mission?.info.seen?.includes(b.mode)));
      }
    };
  },

  /** The attitude as four numbers: how far (w) and about which axis (x, y, z) the CORE is turned. */
  quat(root, t, ctx, options) {
    const angle = readout(t('inst.quat.angle'), '°');
    angle.root.classList.add('big');
    const bars = el('div', 'bars');
    const rows = ['w', 'x', 'y', 'z'].map((name, k) => {
      const row = el('div', 'bar-row');
      const track = el('div', 'bar-track');
      const fill = el('div', `bar-fill ${k === 0 ? 'axis-w' : `axis-${k - 1}`}`);
      track.append(fill, el('div', 'bar-zero'));
      const value = el('span', 'bar-value', '–');
      row.append(el('span', `axis-chip ${k === 0 ? 'axis-w' : `axis-${k - 1}`}`, name), track, value);
      bars.append(row);
      return { fill, value };
    });
    const formula = el('p', 'inst-note formula', t('inst.quat.formula'));
    const hint = el('p', 'inst-note');
    const zero = el('button', 'small ghost', t('inst.quat.zero'));
    zero.type = 'button';
    zero.addEventListener('click', () => options.onAction?.('zero'));
    root.append(angle.root, bars, formula, hint, zero);
    return ({ mission, slow }) => {
      const info = mission?.info;
      if (!info?.quat) return;
      rows.forEach((r, k) => {
        const share = clamp(Math.abs(info.quat[k])) * 50;
        r.fill.style.width = `${share}%`;
        r.fill.style.left = info.quat[k] >= 0 ? '50%' : `${50 - share}%`;
        if (slow) r.value.textContent = signed(info.quat[k], 2);
      });
      if (!slow) return;
      angle.value.textContent = Math.round(info.angle);
      hint.textContent = t(`inst.quat.hint.${info.phase}`);
    };
  },

  /** One slide across the desk: its acceleration, the speed that adds up from it, the distance that adds up from that. */
  travel(root, t) {
    const tiles = el('div', 'tiles');
    const tile = (label, unit) => {
      const node = el('div', 'tile');
      const value = el('b', '', '–');
      node.append(el('span', '', label), value, el('i', '', unit));
      tiles.append(node);
      return value;
    };
    const distance = tile(t('inst.travel.distance'), 'cm');
    const peak = tile(t('inst.travel.peak'), 'cm/s');
    const canvas = el('canvas', 'travel-plot');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', t('inst.travel.plot'));
    const hint = el('p', 'inst-note', t('inst.travel.hint'));
    root.append(tiles, canvas, hint);

    const g = canvas.getContext('2d');
    const P = palette(); // the instrument is rebuilt when the theme changes
    const PANELS = [
      { label: t('inst.travel.acc'), color: P.lin, floor: 2, centred: true },
      { label: t('inst.travel.speed'), color: P.ink, floor: 0.3 },
      { label: t('inst.travel.dist'), color: P.ink, floor: 0.1 },
    ];
    let drawn = '';

    function draw(trace) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(rect.width * dpr), h = Math.round(rect.height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, rect.width, rect.height);
      const n = trace.n;
      // everything is shown along the line of travel: towards where the move has got to
      let dx = n ? trace.px[n - 1] : 1, dy = n ? trace.py[n - 1] : 0;
      if (n && Math.hypot(dx, dy) < 0.005) {
        dx = trace.vx[n - 1];
        dy = trace.vy[n - 1];
      }
      const norm = Math.hypot(dx, dy) || 1;
      dx /= norm;
      dy /= norm;
      const series = [
        (i) => trace.ax[i] * dx + trace.ay[i] * dy,
        (i) => trace.vx[i] * dx + trace.vy[i] * dy,
        (i) => trace.px[i] * dx + trace.py[i] * dy,
      ];
      const span = Math.max(0.6, n ? trace.t[n - 1] : 0);
      const gap = 10;
      const panelH = (rect.height - 2 * gap) / 3;
      // follows the reader's text size, as far as the small panels allow
      const labelPx = 11 * clamp(Number(document.documentElement.style.getPropertyValue('--ts')) || 1, 0.85, 1.35);
      g.font = `${labelPx}px -apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", sans-serif`;
      g.textBaseline = 'top';
      PANELS.forEach((panel, k) => {
        const top = k * (panelH + gap);
        const value = series[k];
        let max = panel.floor;
        for (let i = 0; i < n; i++) max = Math.max(max, Math.abs(value(i)));
        const zero = panel.centred ? top + panelH / 2 + 6 : top + panelH - 4;
        const unitPx = (panel.centred ? panelH / 2 - 8 : panelH - 20) / max;
        const x = (i) => (trace.t[i] / span) * rect.width;
        const y = (i) => zero - value(i) * unitPx;
        g.fillStyle = P.muted;
        g.fillText(panel.label, 0, top);
        g.strokeStyle = P.baseline;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(0, zero + 0.5);
        g.lineTo(rect.width, zero + 0.5);
        g.stroke();
        if (n < 2) return;
        g.beginPath();
        g.moveTo(x(0), zero);
        for (let i = 0; i < n; i++) g.lineTo(x(i), y(i));
        g.lineTo(x(n - 1), zero);
        g.closePath();
        // the shaded area of one panel is the height of the curve in the next: that is "adding up"
        g.globalAlpha = 0.18;
        g.fillStyle = panel.color;
        g.fill();
        g.globalAlpha = 1;
        g.beginPath();
        for (let i = 0; i < n; i++) (i ? g.lineTo(x(i), y(i)) : g.moveTo(x(i), y(i)));
        g.strokeStyle = panel.color;
        g.lineWidth = 2;
        g.lineJoin = 'round';
        g.stroke();
      });
      return true;
    }

    return ({ frame, mission, slow }) => {
      const tr = frame?.travel;
      if (!tr) return;
      const key = `${tr.trace.n}|${tr.moving}|${tr.count}`;
      if (key !== drawn && draw(tr.trace)) drawn = key;
      if (!slow) return;
      const info = mission?.info;
      const shown = info && (info.moving || info.distance > 0);
      distance.textContent = shown ? Math.round(info.distance * 100) : '–';
      peak.textContent = shown && info.peakSpeed > 0 ? Math.round(info.peakSpeed * 100) : '–';
      hint.textContent = !info ? t('inst.travel.hint')
        : info.moving ? t('inst.travel.moving')
          : info.short ? t('inst.travel.short', { cm: Math.round(info.distance * 100) })
            : info.distance > 0 ? t('inst.travel.check') : t('inst.travel.hint');
      hint.classList.toggle('warn', Boolean(info?.short));
    };
  },

  outro(root, t) {
    const code = el('pre', 'code');
    code.textContent = [
      "const ble = new OrpheCoreInsole({",
      "  profile: coreProfile(),",
      "});",
      "ble.on('converted_acc', (a) => {",
      "  console.log(a.x, a.y, a.z); // G",
      "});",
      "ble.on('converted_gyro', (g) => {",
      "  console.log(g.x, g.y, g.z); // °/s",
      "});",
      "await ble.begin('SENSOR_VALUES');",
    ].join('\n');
    const links = el('div', 'links');
    for (const [key, href] of [['link.viewer', '../core.html'], ['link.examples', '../index.html'], ['link.sdk', 'https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js#readme']]) {
      const a = el('a', '', t(key));
      a.href = href;
      links.append(a);
    }
    root.append(el('p', 'inst-note', t('inst.code.caption')), code, links);
    return () => {};
  },
};

/** Which instrument each lesson step shows. */
export const INSTRUMENT_FOR_STEP = Object.freeze({
  intro: 'six', a1: 'accBars', a2: 'accBars', a3: 'accPeak', a4: 'slide', a5: 'toss',
  b1: 'gyroBars', b2: 'gyroChecks', b3: 'turn', b4: 'gyroPeak', c1: 'fusion', c2: 'quat', c3: 'travel', c4: 'outro',
});

/**
 * @param {string} kind    a key of BUILDERS
 * @param {HTMLElement} root  emptied and filled
 * @returns {(view: object) => void}
 */
export function createInstrument(kind, root, t, ctx, options = {}) {
  root.replaceChildren();
  root.dataset.kind = kind;
  const build = BUILDERS[kind];
  return build ? build(root, t, ctx, options) : () => {};
}
