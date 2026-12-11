import assert from 'node:assert/strict';
import test from 'node:test';

const base = new URL('../../example/motion-basics/src/', import.meta.url);
const vec = await import(new URL('vec.js', base).href);
const { MotionPipeline, TravelMeter, tossHeight } = await import(new URL('signal.js', base).href);
const { STEPS, TARGETS, createContext, createDetector } = await import(new URL('missions.js', base).href);
const { SCRIPTS, SCRIPT_FOR_STEP, createSimulator } = await import(new URL('simulator.js', base).href);

const near = (actual: number, expected: number, tolerance: number, label = '') =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label} expected ${expected} ± ${tolerance}, got ${actual}`);

/** Runs a script through the pipeline and (optionally) a mission detector. */
function run(script: string, seconds: number, mission: string | null = null, options: Record<string, unknown> = {}) {
  const sim = createSimulator({ seed: 3, ...options });
  sim.setScript(script);
  const pipeline = new MotionPipeline();
  const ctx = (options.ctx as ReturnType<typeof createContext>) ?? createContext();
  const detector = mission ? createDetector(mission, ctx) : null;
  const frames = [];
  let doneAt: number | null = null;
  for (let i = 0; i < seconds * sim.rate; i++) {
    const sample = sim.next();
    const frame = pipeline.push(sample.acc, sample.gyro, sample.dt);
    frames.push(frame);
    if (detector?.update(frame).justDone) doneAt = frame.t;
  }
  return { frames, doneAt, detector, ctx, pipeline };
}

test('axis mappings: parsing, round trip and rejection of left-handed or malformed specs', () => {
  const axes = vec.parseAxes('y,-x,z');
  assert.deepEqual(vec.toBody(axes, [1, 2, 3]), [2, -1, 3]);
  assert.deepEqual(vec.toSensor(axes, vec.toBody(axes, [1, 2, 3])), [1, 2, 3]);
  assert.deepEqual(vec.sensorAxisInBody(axes, 0), [0, -1, 0]);
  assert.equal(vec.parseAxes('x,y,z').spec, 'x,y,z');
  for (const bad of ['x,y,-z', 'x,x,z', 'a,b,c', '', 'x,y']) assert.equal(vec.parseAxes(bad).spec, vec.DEFAULT_AXES, bad);
});

test('quaternion helpers rotate the way the pipeline assumes', () => {
  const quarter = vec.qfromAxisAngle([0, 0, 1], Math.PI / 2);
  const turned = vec.qrot(quarter, [1, 0, 0]);
  near(turned[0], 0, 1e-12);
  near(turned[1], 1, 1e-12);
  const toUp = vec.qfromTo(vec.unit([0.3, -0.5, 0.2]), [0, 0, 1]);
  const up = vec.qrot(toUp, vec.unit([0.3, -0.5, 0.2]));
  near(up[2], 1, 1e-9);
  near(vec.qangle(quarter), Math.PI / 2, 1e-12);
  const back = vec.qtoRotVec(vec.qfromRotVec([0.2, -0.4, 0.1]));
  near(back[1], -0.4, 1e-9);
});

test('a resting device reads 1 G straight up, no rotation and no acceleration once gravity is removed', () => {
  const { frames } = run('rest', 2);
  const last = frames.at(-1);
  near(last.accMag, 1, 0.02, '|acc|');
  assert.ok(last.gyroMag < 2, `gyro ${last.gyroMag}`);
  assert.ok(last.linMag < 0.03, `linear ${last.linMag}`);
  assert.ok(last.still);
  near(last.up[2], 1, 0.01, 'up along sensor z');
});

test('the gyro bias is learned at rest', () => {
  const { pipeline } = run('rest', 6);
  near(pipeline.bias[0], 0.5, 0.15);
  near(pipeline.bias[1], -0.4, 0.15);
});

test('the fused attitude follows a tilt: stood on its end, "up" moves from sensor z to the long axis', () => {
  const { frames } = run('stand', 4);
  const up = frames.at(-1).up;
  // CORE 3.0: sensor y runs along the long edge and is positive towards the ▽ end, which is now down
  near(up[1], -1, 0.03, 'up along -sensor y');
  near(up[2], 0, 0.05);
});

test('free flight is measured as air time', () => {
  const { frames } = run('toss', 3);
  const air = Math.max(...frames.map((f) => f.airTime));
  near(air, 0.45, 0.03, 'air time');
  near(tossHeight(air), 0.25, 0.04, 'height');
});

test('every lesson with a motion mission is cleared by its demonstration within one loop', () => {
  for (const step of STEPS) {
    if (!step.mission || step.mission === 'fusion') continue;
    const script = SCRIPT_FOR_STEP[step.id];
    const ctx = createContext();
    if (step.id === 'a2') ctx.restAxis = 2;
    const { doneAt } = run(script, SCRIPTS[script].period, step.mission, { ctx });
    assert.ok(doneAt !== null, `${step.id} (${step.mission}) was not cleared by "${script}"`);
  }
});

test('missions also clear with a different sensor mounting', () => {
  for (const axes of ['x,y,z', 'y,-x,z', 'z,x,y']) {
    for (const [script, mission] of [['stand', 'stand'], ['slide', 'slide'], ['axes', 'axes'], ['turn', 'turn']]) {
      const sim = createSimulator({ axes });
      sim.setScript('rest');
      const pipeline = new MotionPipeline();
      const ctx = createContext();
      const rest = createDetector('rest', ctx);
      for (let i = 0; i < 2 * sim.rate; i++) {
        const s = sim.next();
        rest.update(pipeline.push(s.acc, s.gyro, s.dt));
      }
      assert.ok(rest.state.done, `rest with ${axes}`);
      sim.setScript(script);
      const detector = createDetector(mission, ctx);
      for (let i = 0; i < SCRIPTS[script as string].period * sim.rate; i++) {
        const s = sim.next();
        detector.update(pipeline.push(s.acc, s.gyro, s.dt));
      }
      assert.ok(detector.state.done, `${mission} with ${axes}`);
    }
  }
});

test('a device lying still clears only the "do nothing" missions', () => {
  for (const mission of ['stand', 'shake', 'slide', 'toss', 'axes', 'turn', 'spin']) {
    const ctx = createContext();
    ctx.restAxis = 2;
    const { doneAt } = run('rest', 6, mission, { ctx });
    assert.equal(doneAt, null, `${mission} cleared at rest`);
  }
  for (const mission of ['rest', 'quiet']) assert.ok(run('rest', 3, mission).doneAt !== null, mission);
});

test('gentle handling does not clear the vigorous missions', () => {
  for (const mission of ['shake', 'toss', 'spin']) assert.equal(run('free', 16, mission).doneAt, null, mission);
  // turning in place is not a slide, and a slide is not a turn
  assert.equal(run('turn', 7.4, 'slide').doneAt, null, 'turn → slide');
  assert.equal(run('slide', 4.4, 'turn').doneAt, null, 'slide → turn');
  assert.equal(run('slide', 4.4, 'axes').doneAt, null, 'slide → axes');
});

test('the quarter turn reports the angle it measured and rejects a half turn', () => {
  const { detector } = run('turn', 3.5, 'turn');
  near(detector.state.info.angle, 90, 4, 'angle');
  assert.ok(detector.state.done);

  // a 180° turn: reuse the spin script's start (it passes 90° without stopping)
  const spin = run('spin', 4, 'turn');
  assert.equal(spin.doneAt, null);
});

test('thresholds follow the range the device is set to', () => {
  const ctx = createContext({ accRange: 2, gyroRange: 500 });
  assert.equal(createDetector('shake', ctx).update(run('rest', 0.1).frames[0]).info.target, 1.8);
  assert.equal(createDetector('spin', ctx).update(run('rest', 0.1).frames[0]).info.target, 450);
  assert.equal(TARGETS.shakeG, 3);
});

test('the fusion mission is cleared from the UI after all three modes were opened', () => {
  const detector = createDetector('fusion', createContext());
  detector.visit('acc');
  detector.visit('gyro');
  assert.equal(detector.state.done, false);
  detector.visit('acc');
  assert.equal(detector.state.done, false);
  detector.visit('fused');
  assert.ok(detector.state.done);
});

test('gyro-only attitude drifts away from the fused one, accelerometer-only is thrown off by shaking', () => {
  const { frames } = run('fusion', 16);
  const angleBetween = (a: number[], b: number[]) => (vec.qangle(vec.qmul(vec.qconj(a), b)) * 180) / Math.PI;
  const end = frames.at(-1);
  assert.ok(angleBetween(end.q, end.qGyro) > 3, 'gyro-only should have drifted');
  const upError = (f: { q: number[]; qAcc: number[] }) => {
    const a = vec.qrot(vec.qconj(f.q), [0, 0, 1]);
    const b = vec.qrot(vec.qconj(f.qAcc), [0, 0, 1]);
    return (Math.acos(Math.min(1, vec.dot(a, b))) * 180) / Math.PI;
  };
  const calm = Math.max(...frames.filter((f) => f.t > 2 && f.t < 5).map(upError));
  const shaken = Math.max(...frames.filter((f) => f.t > 6.3 && f.t < 7.6).map(upError));
  assert.ok(calm < 6, `calm ${calm}`);
  assert.ok(shaken > 15, `shaken ${shaken}`);
});

test('a detector made before connecting follows the range that the device reports later', () => {
  const ctx = createContext();
  const shake = createDetector('shake', ctx);
  const spin = createDetector('spin', ctx);
  const frame = run('rest', 0.1).frames[0];
  assert.equal(shake.update(frame).info.target, 3);
  ctx.accRange = 2;
  ctx.gyroRange = 250;
  assert.equal(shake.update(frame).info.target, 1.8);
  assert.equal(spin.update(frame).info.target, 225);
});

test('a single spike, such as a knock on the desk, is not a shake', () => {
  const pipeline = new MotionPipeline();
  const detector = createDetector('shake', createContext());
  let done = false;
  for (let i = 0; i < 400; i++) {
    const knock = i === 200;
    done ||= detector.update(pipeline.push([0, 0, knock ? 6 : 1], [0, 0, 0], 0.005)).done;
  }
  assert.equal(done, false);
  // … but 30 ms above the target is
  for (let i = 0; i < 6; i++) done ||= detector.update(pipeline.push([0, 0, 4], [0, 0, 0], 0.005)).done;
  assert.equal(done, true);
});

test('the axes mission wants a real turn about each axis, not scattered flicks', () => {
  const pipeline = new MotionPipeline();
  const detector = createDetector('axes', createContext());
  const feed = (gyro: number[], samples: number) => {
    for (let i = 0; i < samples; i++) detector.update(pipeline.push([0, 0, 1], gyro, 0.005));
  };
  // 25 ms flicks about each axis, far apart: 0.4 s in total per axis, never sustained
  for (let round = 0; round < 16; round++) {
    for (const gyro of [[300, 0, 0], [0, 300, 0], [0, 0, 300]]) {
      feed(gyro, 5);
      feed([0, 0, 0], 20);
    }
  }
  assert.deepEqual(detector.state.info.checked, [false, false, false]);
  // a quarter-second turn about each axis
  for (const gyro of [[300, 0, 0], [0, 300, 0], [0, 0, 300]]) {
    feed(gyro, 50);
    feed([0, 0, 0], 20);
  }
  assert.equal(detector.state.done, true);
});

test('a slow steady tilt is not mistaken for gyro bias', () => {
  const pipeline = new MotionPipeline();
  // tipping about sensor x at 4 deg/s for 8 s: gravity swings from z towards y, the gyro reads a constant 4
  let frame;
  for (let i = 0; i < 1600; i++) {
    const angle = (4 * i * 0.005 * Math.PI) / 180;
    frame = pipeline.push([0, Math.sin(angle), Math.cos(angle)], [4, 0, 0], 0.005);
  }
  assert.ok(Math.abs(pipeline.bias[0]) < 1.5, `bias ${pipeline.bias[0]}`);
  assert.ok(frame.gyroMag > 2.5, `rate still visible: ${frame.gyroMag}`);
});

test('adding acceleration up twice gives the distance of a slide', () => {
  // the demonstration slides 21 cm (the short edge of an A4 sheet) out and 21 cm back
  const { frames } = run('travel', SCRIPTS.travel.period);
  const last = frames.at(-1).travel;
  assert.equal(last.count, 2, 'two moves: out and back');
  near(last.last.distance, 0.21, 0.02, 'distance');
  near(last.last.peakSpeed, 0.5625, 0.06, 'peak speed (15/8 × D / T for a minimum-jerk move)');
  assert.equal(last.moving, false);

  // 30 cm in 0.6 s, and the same with the sensor mounted another way round
  for (const axes of ['-x,-y,z', 'z,x,y']) {
    const slide = run('slide', SCRIPTS.slide.period, null, { axes }).frames.at(-1).travel;
    near(slide.last.distance, 0.3, 0.03, `slide ${axes}`);
  }
});

test('the distance meter: nothing at rest, velocity pinned to zero when the device stops', () => {
  const rest = run('rest', 8).frames.at(-1).travel;
  assert.equal(rest.count, 0);
  assert.equal(rest.moving, false);

  // a constant error on the acceleration (a tilt that was not removed) while the device moves 20 cm:
  // the raw double integral runs away, the stop tells the meter how much of it was error
  const meter = new TravelMeter();
  const g = 9.80665;
  const T = 0.6;
  const D = 0.2;
  const error = 0.02; // G
  let state;
  for (let i = 0; i < 400; i++) {
    const t = i * 0.005 - 0.2;
    const u = t / T;
    const a = t > 0 && t < T ? (D / (T * T)) * (60 * u - 180 * u * u + 120 * u * u * u) : 0; // minimum jerk
    const moving = t > 0 && t < T;
    state = meter.update([a / g + (moving ? error : 0), 0, 0], moving ? 0 : Math.max(0, t > 0 ? t - T : 1), 0.005);
  }
  assert.equal(state.count, 1);
  near(state.last.distance, D, 0.012, 'distance with the error taken out');
  near(state.last.duration, T, 0.08, 'duration');
});

test('the quaternion mission: turn away from the starting pose and come back to (1, 0, 0, 0)', () => {
  const { detector, doneAt, frames } = run('quat', SCRIPTS.quat.period, 'quat');
  assert.ok(doneAt !== null, 'cleared by the demonstration');
  const info = detector.state.info;
  near(info.quat[0], 1, 0.02, 'w back at 1');
  near(info.angle, 0, 12, 'angle back at 0');

  // half way through, the device is turned 120° about the (1, 1, 0) diagonal of the case
  const half = createDetector('quat', createContext());
  let seen = null;
  for (const frame of frames) {
    half.update(frame);
    if (!seen && frame.t >= 3.2) seen = half.state.info;
  }
  near(seen.angle, 120, 4, 'angle');
  near(seen.quat[0], 0.5, 0.04, 'w = cos(120° / 2)');
  near(Math.hypot(seen.axis[0], seen.axis[1], seen.axis[2]), 1, 1e-6, 'unit axis');
  near(Math.abs(seen.axis[2]), 0, 0.06, 'the axis lies in the plane of the case');
  assert.equal(seen.phase, 'away');

  // "make this pose the reference" puts the numbers back to (1, 0, 0, 0)
  const zeroed = createDetector('quat', createContext());
  for (const frame of frames.slice(0, 700)) zeroed.update(frame);
  assert.ok(zeroed.state.info.angle > 100);
  zeroed.visit('zero');
  zeroed.update(frames[700]);
  near(zeroed.state.info.angle, 0, 2, 'angle after zeroing');

  // resting does not clear it
  assert.equal(run('rest', 6, 'quat').doneAt, null);
});

test('the distance mission wants at least 10 cm, and a fresh move after the step opened', () => {
  assert.ok(run('travel', SCRIPTS.travel.period, 'travel').doneAt !== null);
  assert.equal(run('rest', 6, 'travel').doneAt, null);
  assert.equal(run('turn', 7.4, 'travel').doneAt, null, 'turning on the spot is not travel');
  assert.equal(TARGETS.travelM, 0.1);
});
