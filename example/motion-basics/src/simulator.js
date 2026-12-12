// A virtual ORPHE CORE that performs each lesson's motion. Pure logic.
//
// It is used three ways: the demo mode (no device needed), the "show me" playback next to a real device,
// and the unit tests of the mission detectors.
//
// A script gives the pose of the case over time: orientation (body → world) and position [m].
// The sensor readings follow from physics: the gyro reads how fast the orientation changes, and the
// accelerometer reads (acceleration + gravity) seen from the case — so a resting device reads 1 G upward
// and a device in free flight reads 0.

import { DEG, DEFAULT_AXES, QID, createRng, parseAxes, qconj, qfromAxisAngle, qmul, qrot, qtoRotVec, toSensor, unit } from './vec.js';

const G0 = 9.80665;
const X = [1, 0, 0];
const Y = [0, 1, 0];
const Z = [0, 0, 1];
const DIAGONAL = unit([1, 1, 0]);
const rot = (axis, deg) => qfromAxisAngle(axis, deg * DEG);

/** Smooth 0 → 1 with zero velocity and acceleration at both ends (minimum jerk). */
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (10 - 15 * u + 6 * u * u));
/** Progress of a move that starts at t0 and lasts d. */
const ramp = (t, t0, d) => ease((t - t0) / d);
/** 0 → 1 → 0: out during [t0, t0+d], back during [t1, t1+d]. */
const outAndBack = (t, t0, t1, d) => ramp(t, t0, d) - ramp(t, t1, d);

const TOSS = (() => {
  const push = 2.5 * G0; // the hand accelerates the device upward
  const t1 = 0.09;
  const v0 = push * t1;
  const z1 = 0.5 * push * t1 * t1;
  const air = (2 * v0) / G0;
  return { push, t1, v0, z1, air };
})();

function tossHeightAt(t) {
  const { push, t1, v0, z1, air } = TOSS;
  if (t <= 0) return 0;
  if (t < t1) return 0.5 * push * t * t;
  const tf = t - t1;
  if (tf < air) return z1 + v0 * tf - 0.5 * G0 * tf * tf;
  const tc = tf - air;
  if (tc < t1) return z1 - v0 * tc + 0.5 * push * tc * tc;
  return 0;
}

/** Angle [deg] of a spin that speeds up to `top` deg/s, holds, and slows down again. */
function spinAngle(t, up, hold, top) {
  if (t <= 0) return 0;
  if (t < up) return (0.5 * top * t * t) / up;
  if (t < up + hold) return 0.5 * top * up + top * (t - up);
  const td = Math.min(t - up - hold, up);
  return 0.5 * top * up + top * hold + top * td - (0.5 * top * td * td) / up;
}

const wobble = (t, amount = 1) =>
  qmul(
    rot(Z, 35 * amount * Math.sin((2 * Math.PI * t) / 8)),
    qmul(rot(X, 24 * amount * Math.sin((2 * Math.PI * t) / 4)), rot(Y, 18 * amount * Math.sin((2 * Math.PI * t) / 5.3333))),
  );

/** Each script: { period [s], pose(t) → { q: body → world, p: [x, y, z] metres } } and returns to its start pose. */
export const SCRIPTS = Object.freeze({
  rest: { period: 4, pose: () => ({ q: QID, p: [0, 0, 0] }) },
  idle: { period: 16, pose: (t) => ({ q: wobble(t, 0.5), p: [0, 0, 0] }) },
  // lie flat with the ▽ pointing away, then stand on the ▽ end; the slower half turn brings the logo round to the viewer
  stand: {
    period: 7,
    pose: (t) => ({ q: qmul(rot(Z, 180 * outAndBack(t, 0.6, 4.6, 2)), rot(X, 90 * outAndBack(t, 1, 5, 1))), p: [0, 0, 0] }),
  },
  shake: {
    period: 4.2,
    pose: (t) => {
      const envelope = ramp(t, 1.2, 0.25) - ramp(t, 2.75, 0.25);
      return { q: QID, p: [0.035 * envelope * Math.sin(2 * Math.PI * 5 * (t - 1.2)), 0, 0] };
    },
  },
  slide: { period: 4.4, pose: (t) => ({ q: QID, p: [0.3 * outAndBack(t, 0.8, 2.6, 0.6) - 0.15, 0, 0] }) },
  toss: { period: 3.5, pose: (t) => ({ q: QID, p: [0, 0, tossHeightAt(t - 1)] }) },
  axes: {
    period: 5.5,
    pose: (t) => ({
      q: qmul(rot(X, 80 * outAndBack(t, 0.5, 1.0, 0.5)), qmul(rot(Y, 80 * outAndBack(t, 2.0, 2.5, 0.5)), rot(Z, 80 * outAndBack(t, 3.5, 4.0, 0.5)))),
      p: [0, 0, 0],
    }),
  },
  turn: { period: 7.4, pose: (t) => ({ q: rot(Z, 90 * outAndBack(t, 1, 4.2, 0.9)), p: [0, 0, 0] }) },
  // 5 full turns, so the pose at the end of the period equals the start
  spin: { period: 4, pose: (t) => ({ q: rot(Z, spinAngle(t - 0.5, 0.6, 1.4, 900)), p: [0, 0, 0] }) },
  fusion: {
    period: 16,
    pose: (t) => {
      const envelope = ramp(t, 6, 0.3) - ramp(t, 7.6, 0.3);
      return { q: wobble(t), p: [0.02 * envelope * Math.sin(2 * Math.PI * 5 * (t - 6)), 0, 0] };
    },
  },
  // 120° about a diagonal of the case and back: one turn that no single sensor axis describes
  quat: { period: 7, pose: (t) => ({ q: qfromAxisAngle(DIAGONAL, 120 * DEG * outAndBack(t, 1.2, 4.2, 1.0)), p: [0, 0, 0] }) },
  // 21 cm, the short edge of an A4 sheet, in 0.7 s and back
  travel: { period: 5.6, pose: (t) => ({ q: QID, p: [0.21 * outAndBack(t, 1.0, 3.3, 0.7) - 0.105, 0, 0] }) },
  free: { period: 16, pose: (t) => ({ q: wobble(t), p: [0, 0, 0] }) },
});

/** Which script demonstrates which lesson step. */
export const SCRIPT_FOR_STEP = Object.freeze({
  intro: 'idle', a1: 'rest', a2: 'stand', a3: 'shake', a4: 'slide', a5: 'toss',
  b1: 'rest', b2: 'axes', b3: 'turn', b4: 'spin', c1: 'fusion', c2: 'quat', c3: 'travel', c4: 'free',
});

/**
 * @param {{ axes?: string, rate?: number, seed?: number, noise?: boolean }} [options]
 *   axes: how the sensor sits in the case (see vec.js), rate: samples per second
 */
export function createSimulator({ axes = DEFAULT_AXES, rate = 200, seed = 7, noise = true } = {}) {
  const mapping = parseAxes(axes);
  const rng = createRng(seed);
  const dt = 1 / rate;
  const h = dt / 2;
  const bias = noise ? [0.5, -0.4, 0.3] : [0, 0, 0];
  let script = SCRIPTS.rest;
  let t = 0;

  const poseAt = (time) => script.pose(((time % script.period) + script.period) % script.period);

  return {
    rate,
    get time() {
      return t;
    },
    setScript(name, startAt = 0) {
      script = SCRIPTS[name] ?? SCRIPTS.rest;
      t = startAt;
    },
    /** @returns {{ acc: number[], gyro: number[], dt: number, pose: { q: number[], p: number[] } }} */
    next() {
      const now = poseAt(t);
      const before = poseAt(t - h);
      const after = poseAt(t + h);
      const turn = qtoRotVec(qmul(qconj(before.q), after.q)); // rotation over one sample, in the body frame
      const gyroB = [turn[0] / dt / DEG, turn[1] / dt / DEG, turn[2] / dt / DEG];
      const accW = [0, 1, 2].map((i) => (after.p[i] - 2 * now.p[i] + before.p[i]) / (h * h));
      const forceB = qrot(qconj(now.q), [accW[0] / G0, accW[1] / G0, accW[2] / G0 + 1]);
      const acc = toSensor(mapping, forceB);
      const gyro = toSensor(mapping, gyroB);
      if (noise) {
        for (let i = 0; i < 3; i++) {
          acc[i] += 0.004 * rng.gauss();
          gyro[i] += bias[i] + 0.15 * rng.gauss();
        }
      }
      t += dt;
      return { acc, gyro, dt, pose: now };
    },
  };
}
