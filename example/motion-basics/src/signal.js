// Turns raw IMU samples into the quantities the lessons talk about. Pure logic: no DOM, no Bluetooth.
//
// Input per sample: acc [G] and gyro [deg/s] in the sensor frame, and the time since the previous sample.
// Output per sample (a "frame"): magnitudes, the direction of "up", acceleration without gravity,
// whether the device is at rest or in free fall, and three attitude estimates (fused / gyro only / acc only).
//
// World frame: +Z is up, heading (rotation about Z) is arbitrary because a 6-axis IMU cannot see north.

import { DEG, QID, clamp, cross, len, qconj, qfromRotVec, qfromTo, qmul, qnormalize, qrot, scale, sub, unit } from './vec.js';

const UP = [0, 0, 1];

export const SIGNAL = Object.freeze({
  stillGyroDps: 6, // |gyro - bias| below this, …
  stillAccG: 0.06, // … ||acc| - 1| below this, …
  stillSteadyG: 0.035, // … and the reading this close to its own recent average, counts as resting
  gripSteadyG: 0.012, // the attitude holds on to gravity firmly only while the reading is steadier than this
  biasAfterS: 0.5, // resting this long, with gravity holding its direction, before the gyro bias is learned
  biasSteadyRad: 0.021, // gravity may wander this far (1.2°) while the bias is learned
  biasMaxDps: 5, // a real gyro's offset is a few deg/s at most: never learn more than this
  fallG: 0.35, // |acc| below this = free fall
  fallMinS: 0.1, // shortest fall reported as air time
  maxDtS: 0.1, // a longer gap is treated as a break in the stream
});

/** How a movement is cut out of the stream and measured (see TravelMeter). */
export const TRAVEL = Object.freeze({
  startG: 0.04, // level acceleration above this starts a move
  endStillS: 0.3, // at rest this long, with the computed speed well down from its peak, ends it
  endSpeed: 0.15, // [m/s] "well down": below this …
  endSpeedShare: 0.4, // … or below this share of the peak (gliding at a steady speed also reads as rest)
  giveUpStillS: 1.5, // at rest this long ends it whatever the computed speed says (it had drifted)
  maxS: 6, // a longer "move" is not a slide across a desk: discard
  minM: 0.03, // shorter than this is a nudge, not a move
  capacity: 1400, // samples kept of one move (7 s at 200 Hz)
});

const G0 = 9.80665;

/**
 * Distance from acceleration, the way a step length is measured from a foot-mounted sensor:
 *
 *   speed    = acceleration added up over time
 *   distance = speed added up over time
 *
 * Adding up twice also adds up every small error twice, so the sum is only kept over one movement,
 * from rest to rest, and the rest at the end is used as a known fact: the true speed there is zero.
 * Whatever speed the sum shows at that moment is error, and it is taken back out of the whole movement
 * (a "zero-velocity update"). A foot stands still once per step, which is what makes this work for walking.
 *
 * Works in the level plane of the world frame; input is the acceleration with gravity already removed.
 */
export class TravelMeter {
  constructor() {
    const n = TRAVEL.capacity;
    /** The current (or last) move, sample by sample: time [s], acceleration [m/s²], velocity [m/s], position [m]. */
    this.trace = { n: 0, t: new Float32Array(n), ax: new Float32Array(n), ay: new Float32Array(n), vx: new Float32Array(n), vy: new Float32Array(n), px: new Float32Array(n), py: new Float32Array(n) };
    this.reset();
  }

  reset() {
    this.moving = false;
    this.time = 0;
    this.v = [0, 0];
    this.p = [0, 0];
    this.peak = 0;
    this.count = 0; // finished moves
    this.last = null; // { distance [m], duration [s], peakSpeed [m/s] }
    this.trace.n = 0;
  }

  /**
   * @param {number[]} linW  acceleration without gravity, world frame [G]
   * @param {number} stillFor how long the device has been at rest [s]
   * @param {number} dt
   */
  update(linW, stillFor, dt) {
    const tr = this.trace;
    if (!this.moving && dt > 0 && Math.hypot(linW[0], linW[1]) > TRAVEL.startG) {
      this.moving = true;
      this.time = 0;
      this.v = [0, 0];
      this.p = [0, 0];
      this.peak = 0;
      tr.n = 0;
    }
    if (this.moving && dt > 0) {
      const ax = linW[0] * G0, ay = linW[1] * G0;
      this.v[0] += ax * dt;
      this.v[1] += ay * dt;
      this.p[0] += this.v[0] * dt;
      this.p[1] += this.v[1] * dt;
      this.time += dt;
      const speed = Math.hypot(this.v[0], this.v[1]);
      if (speed > this.peak) this.peak = speed;
      if (tr.n < TRAVEL.capacity) {
        const i = tr.n++;
        tr.t[i] = this.time; tr.ax[i] = ax; tr.ay[i] = ay;
        tr.vx[i] = this.v[0]; tr.vy[i] = this.v[1]; tr.px[i] = this.p[0]; tr.py[i] = this.p[1];
      }
      if (this.time > TRAVEL.maxS || tr.n >= TRAVEL.capacity) {
        this.moving = false;
        tr.n = 0;
      } else if ((stillFor >= TRAVEL.endStillS && speed < Math.max(TRAVEL.endSpeed, TRAVEL.endSpeedShare * this.peak)) || stillFor >= TRAVEL.giveUpStillS) {
        this.finish(Math.max(dt, this.time - stillFor));
      }
    }
    return {
      moving: this.moving,
      time: this.time,
      speed: this.moving ? Math.hypot(this.v[0], this.v[1]) : 0,
      distance: Math.hypot(this.p[0], this.p[1]),
      peakSpeed: this.peak,
      count: this.count,
      last: this.last,
      trace: tr,
    };
  }

  /** The device is at rest again: `moved` seconds of motion, then stillness. Take the leftover speed out. */
  finish(moved) {
    const tr = this.trace;
    const [ex, ey] = this.v; // the true speed is zero here, so this is the accumulated error
    let peak = 0;
    for (let i = 0; i < tr.n; i++) {
      const t = tr.t[i];
      // an error that grew steadily while moving: speed error ∝ t, position error ∝ t² / 2
      const share = t < moved ? t / moved : 1;
      const lost = t < moved ? (t * t) / (2 * moved) : moved / 2 + (t - moved);
      tr.vx[i] -= ex * share; tr.vy[i] -= ey * share;
      tr.px[i] -= ex * lost; tr.py[i] -= ey * lost;
      peak = Math.max(peak, Math.hypot(tr.vx[i], tr.vy[i]));
    }
    const end = Math.max(0, tr.n - 1);
    this.p = [tr.px[end], tr.py[end]];
    this.v = [0, 0];
    this.peak = peak;
    this.moving = false;
    const distance = Math.hypot(this.p[0], this.p[1]);
    if (distance >= TRAVEL.minM) {
      this.count += 1;
      this.last = { distance, duration: moved, peakSpeed: peak };
    }
  }
}

export class MotionPipeline {
  constructor() {
    this.reset();
  }

  reset() {
    this.t = 0;
    this.q = null; // sensor → world, gyro + accelerometer
    this.qGyro = null; // sensor → world, gyro only (drifts)
    this.qAcc = null; // sensor → world, accelerometer only (no heading, disturbed by motion)
    this.bias = [0, 0, 0];
    this.accLp = null;
    this.accSlow = null;
    this.travel ??= new TravelMeter();
    this.travel.reset();
    this.stillFor = 0;
    this.steadyFor = 0;
    this.gravLp = null;
    this.gravAnchor = null;
    this.fallFor = 0;
    this.frame = null;
  }

  /** Restart the gyro-only estimate from the fused attitude (used to show how drift builds up). */
  resetGyroOnly() {
    this.qGyro = this.q ? [...this.q] : null;
  }

  /**
   * @param {number[]} acc  [G], sensor frame
   * @param {number[]} gyro [deg/s], sensor frame
   * @param {number} dt     seconds since the previous sample
   */
  push(acc, gyro, dt) {
    const gap = !(dt > 0) || dt > SIGNAL.maxDtS;
    const step = gap ? 0 : dt;
    this.t += gap ? 0.005 : dt;

    const accMag = len(acc);
    const gyroRawMag = len(gyro);
    const w = sub(gyro, this.bias);
    const gyroMag = len(w);
    const dir = unit(acc);

    // Two running averages of the accelerometer: a quick one (noise taken off) and a slow one (where
    // the reading has been lately). While they agree, nothing is pushing the device around: a push along
    // the desk barely changes |acc|, but it does move the reading away from where it was.
    if (!this.accLp) {
      this.accLp = [...acc];
      this.accSlow = [...acc];
    } else if (step > 0) {
      const quick = 1 - Math.exp(-step / 0.04);
      const slow = 1 - Math.exp(-step / 0.25);
      for (let i = 0; i < 3; i++) {
        this.accLp[i] += (acc[i] - this.accLp[i]) * quick;
        this.accSlow[i] += (acc[i] - this.accSlow[i]) * slow;
      }
    }
    const unsteady = len(sub(this.accLp, this.accSlow));

    const still = gyroMag < SIGNAL.stillGyroDps && Math.abs(accMag - 1) < SIGNAL.stillAccG && unsteady < SIGNAL.stillSteadyG;
    this.stillFor = still ? this.stillFor + step : 0;
    // A slow steady tilt looks like an offset on the gyro, but unlike an offset it moves the 1 G
    // around the axes. So the bias is learned only while gravity keeps its direction too.
    if (still && dir) {
      const a = 1 - Math.exp(-step / 0.15);
      this.gravLp = this.gravLp ? this.gravLp.map((v, i) => v + (dir[i] - v) * a) : [...dir];
      this.gravAnchor ??= [...this.gravLp];
      if (len(sub(this.gravLp, this.gravAnchor)) > SIGNAL.biasSteadyRad) {
        this.gravAnchor = [...this.gravLp];
        this.steadyFor = 0;
      } else {
        this.steadyFor += step;
      }
    } else {
      this.gravLp = null;
      this.gravAnchor = null;
      this.steadyFor = 0;
    }
    if (this.steadyFor > SIGNAL.biasAfterS) {
      const k = 1 - Math.exp(-step / 1.0);
      for (let i = 0; i < 3; i++) {
        this.bias[i] = clamp(this.bias[i] + (gyro[i] - this.bias[i]) * k, -SIGNAL.biasMaxDps, SIGNAL.biasMaxDps);
      }
    }

    // ── fused attitude: integrate the gyro, lean on gravity when the accelerometer reads about 1 G ──
    if (!this.q) {
      if (dir && accMag > 0.6 && accMag < 1.5) {
        this.q = qfromTo(dir, UP);
        this.qGyro = [...this.q];
      }
    } else if (step > 0) {
      const upS = qrot(qconj(this.q), UP);
      // gravity is only a good guide while the reading is about 1 G and not being pushed around
      const trust = dir ? clamp(1 - Math.abs(accMag - 1) / 0.3) * clamp(1 - unsteady / 0.1) : 0;
      // At rest gravity is followed firmly, but the grip lets go the moment the reading starts to move:
      // the first few hundredths of a push would otherwise be taken for a tilt.
      const grip = this.stillFor > 0.1 ? 5 * clamp(1 - unsteady / SIGNAL.gripSteadyG) : 0;
      const kp = Math.max(grip, 0.8 * trust);
      const e = dir ? cross(dir, upS) : [0, 0, 0];
      const rate = [w[0] * DEG + kp * e[0], w[1] * DEG + kp * e[1], w[2] * DEG + kp * e[2]];
      this.q = qnormalize(qmul(this.q, qfromRotVec(scale(rate, step))));
      // gyro only: the raw reading, bias and all, so the slow drift is visible
      this.qGyro = qnormalize(qmul(this.qGyro ?? this.q, qfromRotVec(scale(gyro, DEG * step))));
    }

    // ── accelerometer only: "up" is wherever the (lightly smoothed) reading points ──
    const lpDir = unit(this.accLp);
    if (lpDir) this.qAcc = qfromTo(lpDir, UP);

    // ── free fall ──
    let airTime = 0;
    if (accMag < SIGNAL.fallG) this.fallFor += step;
    else {
      if (this.fallFor >= SIGNAL.fallMinS) airTime = this.fallFor;
      this.fallFor = 0;
    }

    const q = this.q ?? QID;
    const up = this.q ? qrot(qconj(q), UP) : (dir ?? UP);
    const lin = sub(acc, up);
    const linW = qrot(q, lin);
    const travel = this.q ? this.travel.update(linW, this.stillFor, step) : this.travel.update([0, 0, 0], this.stillFor, 0);
    this.frame = {
      t: this.t,
      dt: step,
      acc,
      gyro,
      gyroC: w,
      accMag,
      gyroMag,
      gyroRawMag,
      q: this.q,
      qGyro: this.qGyro,
      qAcc: this.qAcc,
      up, // world "up" written in the sensor frame (unit)
      lin, // acceleration with gravity removed [G], sensor frame
      linW, // the same in the world frame
      travel, // the current / last movement across the desk: see TravelMeter
      linMag: len(lin),
      still: this.stillFor > 0.25,
      stillFor: this.stillFor,
      falling: this.fallFor >= 0.05,
      fallFor: this.fallFor,
      airTime, // > 0 on the single sample where a fall ends
    };
    return this.frame;
  }
}

/** Angle between the sensor axis i and "up", in degrees (0 = pointing straight up). */
export function axisTiltDeg(frame, i) {
  return Math.acos(clamp(frame.up[i], -1, 1)) / DEG;
}

/** Height reached by something that spent `airTime` seconds in free fall, thrown up and caught at the same height [m]. */
export const tossHeight = (airTime) => (9.80665 * airTime * airTime) / 8;

/** Index of the largest |component|. */
export function dominantAxis(v) {
  const a = [Math.abs(v[0]), Math.abs(v[1]), Math.abs(v[2])];
  return a[0] >= a[1] && a[0] >= a[2] ? 0 : a[1] >= a[2] ? 1 : 2;
}
