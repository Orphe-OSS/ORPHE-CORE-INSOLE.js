// Motion → sound. Decides, for one frame of motion, how the four sine-wave "voices" should sound;
// sound.js plays them. Kept free of Web Audio so the mapping can be tested.
//
// Voices 0–2 belong to the sensor's X, Y and Z axes (a major chord: C4, E4, G4, so several axes at once
// still sound pleasant); voice 3 carries a single quantity such as the size of the acceleration.
// Every profile is silent while nothing happens: most follow a quantity that is zero at rest, and the
// two that are not (gravity, angle) fade out when the CORE is left alone.

import { clamp } from './vec.js';

export const VOICE_COUNT = 4;
export const PROFILES = Object.freeze(['none', 'gravity', 'magnitude', 'push', 'spin', 'angle', 'speed']);

/** Which profile each lesson step uses (the hint under the mission explains it: i18n `sound.hint.*`). */
export const SONIFY_FOR_STEP = Object.freeze({
  intro: 'none',
  a1: 'gravity', a2: 'gravity', a3: 'magnitude', a4: 'push', a5: 'magnitude',
  b1: 'spin', b2: 'spin', b3: 'spin', b4: 'spin',
  c1: 'gravity', c2: 'angle', c3: 'speed', c4: 'none', // the last step has no mission, so nothing to explain a sound
});

const AXIS_HZ = [261.63, 329.63, 392.0]; // C4, E4, G4
const LOW_HZ = 220; // A3: the note of "nothing special" for the single-quantity voice
const IDLE_AFTER_S = 2.5; // at rest for this long: start fading
const IDLE_FADE_S = 1.5;

const silent = () => [
  { freq: AXIS_HZ[0], gain: 0 },
  { freq: AXIS_HZ[1], gain: 0 },
  { freq: AXIS_HZ[2], gain: 0 },
  { freq: LOW_HZ, gain: 0 },
];

/** One tone per axis that feels gravity; the other way up sounds an octave lower. */
function gravity(voices, frame, idle) {
  for (let i = 0; i < 3; i++) {
    const a = clamp(frame.acc[i], -1, 1);
    voices[i].freq = AXIS_HZ[i] * (a < 0 ? 0.5 : 1);
    voices[i].gain = 0.42 * a * a * idle;
  }
}

/** Size of the acceleration: silent at 1 G, higher the harder it is shaken, low while it falls. */
function magnitude(voices, frame) {
  const off = Math.abs(frame.accMag - 1);
  voices[3].freq = LOW_HZ * 2 ** (clamp(frame.accMag - 1, -1, 8) * 0.38);
  voices[3].gain = 0.45 * clamp((off - 0.08) / 0.5);
}

/** Acceleration with gravity removed: the push that starts a move and the one that stops it. */
function push(voices, frame) {
  voices[3].freq = 196 * 2 ** (Math.min(frame.linMag, 2.5) * 1.1);
  voices[3].gain = 0.45 * clamp((frame.linMag - 0.05) / 0.3);
}

/** One tone per axis being turned; the faster, the further the pitch bends — up for +, down for −. */
function spin(voices, frame) {
  for (let i = 0; i < 3; i++) {
    const rate = frame.gyroC[i];
    const speed = Math.abs(rate);
    voices[i].freq = AXIS_HZ[i] * 2 ** ((Math.sign(rate) * Math.min(speed, 2000)) / 1200);
    voices[i].gain = 0.4 * clamp((speed - 10) / 200);
  }
}

/** How far the CORE is turned away from the reference pose: half a turn is one octave. */
function angle(voices, info, idle) {
  const degrees = clamp(info?.angle ?? 0, 0, 180);
  voices[3].freq = LOW_HZ * 2 ** (degrees / 180);
  voices[3].gain = 0.38 * clamp((degrees - 2) / 10) * idle;
}

/** Speed across the desk while a move is being measured. */
function speed(voices, frame) {
  const travel = frame.travel;
  if (!travel?.moving) return;
  voices[3].freq = 196 * 2 ** (Math.min(travel.speed, 2) * 1.6);
  voices[3].gain = 0.45 * clamp(travel.speed / 0.08);
}

/**
 * @param {string} profile one of PROFILES
 * @param {object|null} frame a frame from MotionPipeline, or null when nothing is being measured
 * @param {object|null} info the current mission's `info` (the angle profile reads `info.angle`)
 * @returns {{ freq: number, gain: number }[]} VOICE_COUNT voices; freq in Hz, gain 0…0.5
 */
export function motionVoices(profile, frame, info) {
  const voices = silent();
  if (!frame || profile === 'none') return voices;
  const idle = clamp(1 - (frame.stillFor - IDLE_AFTER_S) / IDLE_FADE_S);
  if (profile === 'gravity') gravity(voices, frame, idle);
  else if (profile === 'magnitude') magnitude(voices, frame);
  else if (profile === 'push') push(voices, frame);
  else if (profile === 'spin') spin(voices, frame);
  else if (profile === 'angle') angle(voices, info, idle);
  else if (profile === 'speed') speed(voices, frame);
  return voices;
}
