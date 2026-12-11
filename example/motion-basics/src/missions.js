// The lesson steps and the detectors that decide when a "try it" mission is done. Pure logic.
//
// A detector is fed every frame from MotionPipeline and reports { progress: 0..1, done, info }.
// `done` latches: once a mission is cleared it stays cleared, while `info` keeps following the motion
// so people can keep playing with the meters.

import { DEG, QID, clamp, dot, qangle, qconj, qfromRotVec, qmul, qnormalize, scale, unit } from './vec.js';
import { dominantAxis, tossHeight } from './signal.js';

/** part: which sensor the step is about. mission: detector name (null = nothing to clear). */
export const STEPS = Object.freeze([
  { id: 'intro', part: 'intro', mission: null },
  { id: 'a1', part: 'acc', mission: 'rest' },
  { id: 'a2', part: 'acc', mission: 'stand' },
  { id: 'a3', part: 'acc', mission: 'shake' },
  { id: 'a4', part: 'acc', mission: 'slide' },
  { id: 'a5', part: 'acc', mission: 'toss', challenge: true },
  { id: 'b1', part: 'gyro', mission: 'quiet' },
  { id: 'b2', part: 'gyro', mission: 'axes' },
  { id: 'b3', part: 'gyro', mission: 'turn' },
  { id: 'b4', part: 'gyro', mission: 'spin', challenge: true },
  { id: 'c1', part: 'both', mission: 'fusion' },
  { id: 'c2', part: 'both', mission: 'quat' },
  { id: 'c3', part: 'both', mission: 'travel' },
  { id: 'c4', part: 'both', mission: null },
]);

export const TARGETS = Object.freeze({
  restHoldS: 1.5,
  standHoldS: 1.0,
  shakeG: 3,
  tossAirS: 0.12,
  quietHoldS: 1.5,
  quietDps: 8,
  axisDps: 120,
  axisHoldS: 0.2,
  turnDeg: 90,
  turnToleranceDeg: 15,
  spinDps: 720,
  quatAwayDeg: 90,
  quatBackDeg: 15,
  quatBackHoldS: 0.5,
  travelM: 0.1,
});

/** Values shared between steps: what the device can measure, and which axis pointed up at rest. */
export function createContext({ accRange = 16, gyroRange = 2000 } = {}) {
  return { accRange, gyroRange, restAxis: null };
}

const DETECTORS = {
  /** Lying flat and untouched: one axis carries (nearly) the whole 1 G. */
  rest(ctx) {
    let hold = 0;
    return (f) => {
      const axis = dominantAxis(f.acc);
      const flat = f.gyroMag < 10 && Math.abs(f.accMag - 1) < 0.08 && Math.abs(f.acc[axis]) >= 0.92;
      hold = flat ? hold + f.dt : 0;
      const done = hold >= TARGETS.restHoldS;
      if (done) ctx.restAxis = axis;
      return { progress: hold / TARGETS.restHoldS, done, info: { axis, sign: Math.sign(f.acc[axis]) || 1 } };
    };
  },

  /** Stood on an edge: a different axis now carries the 1 G. */
  stand(ctx) {
    let hold = 0;
    let from = ctx.restAxis;
    return (f) => {
      const axis = dominantAxis(f.acc);
      if (from === null) from = axis; // step opened without clearing "rest": compare with the starting pose
      const upright = f.gyroMag < 30 && Math.abs(f.accMag - 1) < 0.12 && Math.abs(f.acc[axis]) >= 0.88 && axis !== from;
      hold = upright ? hold + f.dt : 0;
      return { progress: hold / TARGETS.standHoldS, done: hold >= TARGETS.standHoldS, info: { axis, sign: Math.sign(f.acc[axis]) || 1, from } };
    };
  },

  shake(ctx) {
    let peak = 0;
    const recent = [1, 1, 1];
    return (f) => {
      // the range is read on every sample: the step may have been opened before the device connected
      const target = Math.min(TARGETS.shakeG, ctx.accRange * 0.9);
      // the middle one of the last three samples: a lone spike (a knock on the desk) does not count
      recent.shift();
      recent.push(f.accMag);
      peak = Math.max(peak, [...recent].sort((a, b) => a - b)[1]);
      return { progress: (peak - 1) / (target - 1), done: peak >= target, info: { peak, target, now: f.accMag } };
    };
  },

  /** Slide and stop: a hump of acceleration one way, then a hump the other way, along a level line. */
  slide() {
    let phase = 'idle';
    let dir = null;
    let since = 0;
    let push = 0;
    let brake = 0;
    return (f) => {
      const h = [f.linW[0], f.linW[1], 0];
      const along = dir ? dot(h, dir) : 0;
      since += f.dt;
      if (phase === 'idle') {
        const hm = Math.hypot(h[0], h[1]);
        if (hm > 0.22 && f.gyroMag < 150 && f.q) {
          dir = unit(h);
          phase = 'push';
          since = 0;
          push = 0;
          brake = 0;
        }
      } else if (phase === 'push') {
        if (along > 0) push += along * f.dt;
        if (along < -0.2 && push > 0.015) {
          phase = 'brake';
          since = 0;
        } else if (since > 1.6 || (since > 0.25 && push < 0.004)) {
          phase = 'idle';
          dir = null;
        }
      } else if (phase === 'brake') {
        if (along < 0) brake += -along * f.dt;
        if (brake > 0.012) {
          phase = 'done';
          since = 0;
        } else if (since > 0.8) {
          phase = 'idle';
          dir = null;
        }
      } else if (since > 1.2) {
        // cleared: show the result for a moment, then watch for the next slide
        phase = 'idle';
        dir = null;
      }
      const progress = phase === 'done' ? 1 : phase === 'brake' ? 0.5 + clamp(brake / 0.012) * 0.5 : phase === 'push' ? clamp(push / 0.015) * 0.5 : 0;
      return { progress, done: phase === 'done', info: { phase, along } };
    };
  },

  /** Thrown and caught: the reading drops to about 0 G while nothing supports the device. */
  toss() {
    let best = 0;
    return (f) => {
      if (f.airTime > best) best = f.airTime;
      const live = Math.max(best, f.fallFor);
      return {
        progress: live / TARGETS.tossAirS,
        done: best >= TARGETS.tossAirS,
        info: { airTime: best, height: tossHeight(best), falling: f.falling, now: f.accMag },
      };
    };
  },

  quiet() {
    let hold = 0;
    return (f) => {
      hold = f.gyroRawMag < TARGETS.quietDps ? hold + f.dt : 0;
      return { progress: hold / TARGETS.quietHoldS, done: hold >= TARGETS.quietHoldS, info: { now: f.gyroRawMag } };
    };
  },

  /** Turned about each of the three sensor axes in turn: one sustained turn each, not scattered flicks. */
  axes() {
    const held = [0, 0, 0];
    const checked = [false, false, false];
    return (f) => {
      for (let i = 0; i < 3; i++) {
        const a = Math.abs(f.gyroC[i]);
        // losing the axis for a moment (noise, a wobble) costs a little, stopping costs the whole run
        held[i] = a >= TARGETS.axisDps && a >= 0.8 * f.gyroMag ? held[i] + f.dt : Math.max(0, held[i] - 2 * f.dt);
        if (held[i] >= TARGETS.axisHoldS) checked[i] = true;
      }
      const count = checked.filter(Boolean).length;
      const partial = held.reduce((sum, s, i) => sum + (checked[i] ? 1 : clamp(s / TARGETS.axisHoldS)), 0);
      return { progress: partial / 3, done: count === 3, info: { checked: [...checked], active: f.gyroMag > 40 ? dominantAxis(f.gyroC) : -1 } };
    };
  },

  /** Turn a quarter and stop. The angle is the gyro reading added up over time. */
  turn() {
    let state = 'armed';
    let qTurn = QID;
    let quiet = 0;
    let angle = 0;
    let cleared = false;
    return (f) => {
      quiet = f.gyroMag < 12 ? quiet + f.dt : 0;
      if (state === 'armed') {
        if (f.gyroMag >= 20) {
          state = 'turning';
          qTurn = QID;
          angle = 0;
        }
      }
      if (state === 'turning') {
        qTurn = qnormalize(qmul(qTurn, qfromRotVec(scale(f.gyroC, DEG * f.dt))));
        angle = qangle(qTurn) / DEG;
        if (quiet >= 0.6) {
          if (Math.abs(angle - TARGETS.turnDeg) <= TARGETS.turnToleranceDeg) cleared = true;
          state = 'stopped';
        }
      } else if (state === 'stopped') {
        // the result stays on the dial until the next move starts
        if (f.gyroMag >= 20) state = 'armed';
      }
      const shown = state === 'armed' ? 0 : angle;
      return {
        progress: cleared ? 1 : clamp(shown / TARGETS.turnDeg) * 0.9,
        done: cleared,
        info: { angle: shown, state, rate: f.gyroMag, hit: Math.abs(shown - TARGETS.turnDeg) <= TARGETS.turnToleranceDeg },
      };
    };
  },

  spin(ctx) {
    let peak = 0;
    return (f) => {
      const target = Math.min(TARGETS.spinDps, ctx.gyroRange * 0.9);
      peak = Math.max(peak, f.gyroMag);
      return { progress: peak / target, done: peak >= target, info: { peak, target, now: f.gyroMag } };
    };
  },

  /**
   * The attitude as a quaternion, relative to a reference pose: turn well away, then come back.
   * info.quat is [w, x, y, z] with w = cos(angle / 2) and (x, y, z) = axis × sin(angle / 2); the axis is
   * written along the sensor's own X, Y, Z (it is the one direction the turn leaves where it was).
   */
  quat() {
    let ref = null;
    let phase = 'ready'; // ready → away → home
    let hold = 0;
    let last = { progress: 0, done: false, info: { phase, angle: 0, axis: null, quat: [1, 0, 0, 0], ref: null } };
    const step = (f) => {
      if (!f?.q) return last;
      // until the turn begins, wherever the device comes to rest is the reference
      if (!ref || (phase === 'ready' && f.stillFor >= 0.6)) ref = [...f.q];
      let rel = qmul(qconj(ref), f.q);
      if (rel[3] < 0) rel = rel.map((v) => -v); // q and −q are the same attitude: show the short way round
      const angle = qangle(rel) / DEG;
      if (phase === 'ready' && angle >= TARGETS.quatAwayDeg) phase = 'away';
      if (phase === 'away') {
        hold = angle <= TARGETS.quatBackDeg ? hold + f.dt : 0;
        if (hold >= TARGETS.quatBackHoldS) phase = 'home';
      }
      const away = clamp(angle / TARGETS.quatAwayDeg);
      const back = clamp((TARGETS.quatAwayDeg - angle) / (TARGETS.quatAwayDeg - TARGETS.quatBackDeg));
      last = {
        progress: phase === 'home' ? 1 : phase === 'away' ? 0.5 + 0.45 * back : 0.5 * away,
        done: phase === 'home',
        info: { phase, angle, axis: angle > 1 ? unit([rel[0], rel[1], rel[2]]) : null, quat: [rel[3], rel[0], rel[1], rel[2]], ref },
      };
      return last;
    };
    /** 'zero': make the pose of the next sample the reference. */
    step.visit = (what) => {
      if (what !== 'zero') return;
      ref = null;
      hold = 0;
      if (phase !== 'home') phase = 'ready';
    };
    return step;
  },

  /** Slide across the desk and stop: the distance comes from adding the acceleration up twice. */
  travel() {
    let base = null;
    return (f) => {
      const tr = f.travel;
      if (base === null || tr.count < base) base = tr.count; // only moves made on this step count
      const finished = tr.count > base ? tr.last : null;
      const distance = tr.moving ? tr.distance : (finished?.distance ?? 0);
      const done = Boolean(finished && finished.distance >= TARGETS.travelM);
      return {
        progress: clamp(distance / TARGETS.travelM) * (tr.moving ? 0.9 : 1),
        done,
        info: {
          moving: tr.moving,
          distance,
          speed: tr.speed,
          peakSpeed: tr.moving ? tr.peakSpeed : (finished?.peakSpeed ?? 0),
          short: Boolean(finished && !done && !tr.moving),
        },
      };
    };
  },

  /** Cleared from the UI: every attitude mode has been looked at once. */
  fusion() {
    const seen = new Set();
    const update = () => ({ progress: seen.size / 3, done: seen.size >= 3, info: { seen: [...seen] } });
    update.visit = (mode) => seen.add(mode);
    return update;
  },
};

/**
 * @param {string|null} mission  a name from STEPS[].mission
 * @param {ReturnType<typeof createContext>} ctx
 */
export function createDetector(mission, ctx) {
  const make = mission ? DETECTORS[mission] : null;
  if (!make) return null;
  const step = make(ctx);
  let latched = false;
  let state = { progress: 0, done: false, info: {} };
  return {
    mission,
    get state() {
      return state;
    },
    visit: (value) => {
      step.visit?.(value);
      const next = step();
      latched = latched || next.done;
      state = { progress: latched ? 1 : clamp(next.progress), done: latched, info: next.info };
      return state;
    },
    /** @returns {{ progress: number, done: boolean, info: object, justDone: boolean }} */
    update(frame) {
      const next = step(frame);
      const justDone = next.done && !latched;
      latched = latched || next.done;
      state = { progress: latched ? 1 : clamp(next.progress), done: latched, info: next.info };
      return { ...state, justDone };
    },
  };
}
