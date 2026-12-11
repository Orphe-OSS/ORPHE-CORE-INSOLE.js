// Synthesized sound, no audio files: a chime when a mission is cleared, a tick for buttons, and the
// "motion voices" — sine waves that follow the movement (sonify.js decides their pitch and loudness).

const MOTION_VOLUME = 0.32; // up to four voices of 0.5 each can sound together
const GLIDE_S = 0.035; // how quickly a voice follows its target: fast enough to feel direct, slow enough not to click
const WATCHDOG_S = 0.3; // no update for this long (tab in the background, page stuck): the voices fade by themselves
const SETTLED_S = 0.15; // a voice silent for this long has really faded: its next note may start at once

export function createSound() {
  let context = null;
  let enabled = true; // chime and tick
  let motionEnabled = true; // the motion voices
  let voices = null; // [{ osc, amp, quietSince }] once the motion sound is first needed

  /** Only ever called from a click or a key press: browsers refuse audio that starts without one. */
  function ensureContext() {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return false;
    context ??= new Ctor();
    // 'suspended' before the first click, 'interrupted' after a phone call on iOS
    if (context.state !== 'running') context.resume().catch(() => {});
    return true;
  }

  function tone(frequency, start, duration, gain, type = 'sine') {
    const osc = context.createOscillator();
    const amp = context.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(gain, start + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(amp).connect(context.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  const ready = () => enabled && ensureContext();

  function buildVoices(count) {
    const master = context.createGain();
    master.gain.value = MOTION_VOLUME;
    master.connect(context.destination);
    voices = Array.from({ length: count }, () => {
      const osc = context.createOscillator();
      const amp = context.createGain();
      osc.type = 'sine';
      amp.gain.value = 0;
      osc.connect(amp).connect(master);
      osc.start();
      return { osc, amp, quietSince: -Infinity };
    });
  }

  /**
   * Call once per animation frame with the voices from sonify.js (or null for silence).
   * Does nothing until a click has unlocked audio, so it never starts sound on its own.
   * @param {{ freq: number, gain: number }[] | null} targets
   */
  function motion(targets) {
    if (!context || context.state !== 'running') return;
    const wanted = motionEnabled ? targets : null;
    if (!voices) {
      if (!wanted?.some((voice) => voice.gain > 0)) return;
      buildVoices(wanted.length);
    }
    const now = context.currentTime;
    voices.forEach((voice, i) => {
      const target = wanted?.[i];
      // anything that is not a number is silence: Web Audio throws on NaN
      const gain = target && Number.isFinite(target.freq) && Number.isFinite(target.gain) ? Math.max(0, target.gain) : 0;
      if (gain > 0) {
        const pitch = voice.osc.frequency;
        pitch.cancelScheduledValues(now);
        // a voice that has faded out starts on its note; one that can still be heard glides to it,
        // so a quantity hovering around its threshold does not click
        if (voice.quietSince !== null && now - voice.quietSince > SETTLED_S) pitch.setValueAtTime(target.freq, now);
        else pitch.setTargetAtTime(target.freq, now, GLIDE_S);
      }
      const level = voice.amp.gain;
      level.cancelScheduledValues(now);
      level.setTargetAtTime(gain, now, GLIDE_S);
      if (gain > 0) level.setTargetAtTime(0, now + WATCHDOG_S, 0.08);
      if (gain > 0) voice.quietSince = null;
      else voice.quietSince ??= now;
    });
  }

  return {
    get enabled() { return enabled; },
    set enabled(value) { enabled = Boolean(value); },
    get motionEnabled() { return motionEnabled; },
    set motionEnabled(value) { motionEnabled = Boolean(value); },
    /** Call from a click so the browser allows audio later. */
    unlock() { if (enabled || motionEnabled) ensureContext(); },
    chime() {
      if (!ready()) return;
      const t = context.currentTime;
      tone(784, t, 0.35, 0.16);
      tone(1175, t + 0.1, 0.5, 0.16);
      tone(1568, t + 0.2, 0.7, 0.1);
    },
    tick() {
      if (!ready()) return;
      tone(520, context.currentTime, 0.07, 0.06, 'triangle');
    },
    motion,
  };
}
