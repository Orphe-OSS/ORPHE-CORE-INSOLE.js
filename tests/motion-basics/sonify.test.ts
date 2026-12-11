import assert from 'node:assert/strict';
import test from 'node:test';

const base = new URL('../../example/motion-basics/src/', import.meta.url);
const { MotionPipeline } = await import(new URL('signal.js', base).href);
const { STEPS, createContext, createDetector } = await import(new URL('missions.js', base).href);
const { SCRIPT_FOR_STEP, createSimulator } = await import(new URL('simulator.js', base).href);
const { PROFILES, SONIFY_FOR_STEP, VOICE_COUNT, motionVoices } = await import(new URL('sonify.js', base).href);

type Voice = { freq: number; gain: number };
type Voices = [Voice, Voice, Voice, Voice]; // X, Y, Z and the single-quantity voice

/** A frame with only the fields the sound mapping reads; everything at rest, lying flat. */
const frameOf = (over: Record<string, unknown> = {}) => ({
  acc: [0, 0, 1],
  gyroC: [0, 0, 0],
  accMag: 1,
  linMag: 0,
  stillFor: 0,
  travel: { moving: false, speed: 0 },
  ...over,
});
const loudness = (voices: Voice[]) => voices.reduce((sum, v) => sum + v.gain, 0);

test('every step has a sound profile, and every profile returns a full set of sane voices', () => {
  for (const step of STEPS) assert.ok(PROFILES.includes(SONIFY_FOR_STEP[step.id]), `step ${step.id}`);
  for (const profile of PROFILES) {
    const voices: Voices = motionVoices(profile, frameOf({ acc: [3, -2, 9], gyroC: [900, -1800, 40], accMag: 9.7, linMag: 8, travel: { moving: true, speed: 3 } }), { angle: 170 });
    assert.equal(voices.length, VOICE_COUNT, profile);
    for (const v of voices) {
      assert.ok(Number.isFinite(v.freq) && v.freq >= 60 && v.freq <= 2400, `${profile}: freq ${v.freq}`);
      assert.ok(Number.isFinite(v.gain) && v.gain >= 0 && v.gain <= 0.5, `${profile}: gain ${v.gain}`);
    }
  }
});

test('nothing to measure means silence', () => {
  for (const profile of PROFILES) {
    assert.equal(loudness(motionVoices(profile, null, null)), 0, profile);
  }
  assert.equal(loudness(motionVoices('none', frameOf({ gyroC: [500, 0, 0], accMag: 4 }), null)), 0);
});

test('the two profiles that sound at rest fade out when the CORE is left alone', () => {
  for (const profile of ['gravity', 'angle']) {
    const at = (stillFor: number) => loudness(motionVoices(profile, frameOf({ acc: [0, -1, 0], stillFor }), { angle: 90 }));
    assert.ok(at(0) > 0.3, `${profile}: audible while it was just moved`);
    assert.ok(Math.abs(at(3.25) / at(0) - 0.5) < 0.01, `${profile}: half way through the fade`);
    assert.equal(at(12), 0, `${profile}: silent after a while`);
  }
  // the others follow quantities that are zero at rest
  for (const profile of PROFILES) assert.equal(loudness(motionVoices(profile, frameOf({ stillFor: 12 }), { angle: 0 })), 0, profile);
});

test('a frame with broken numbers never produces a broken voice', () => {
  for (const profile of PROFILES) {
    const voices: Voice[] = motionVoices(profile, frameOf({ acc: [NaN, 0, 1], gyroC: [NaN, 0, 0], accMag: NaN, linMag: NaN, stillFor: NaN, travel: { moving: true, speed: NaN } }), { angle: NaN });
    for (const v of voices) assert.ok(!(v.gain > 0) || Number.isFinite(v.freq), `${profile}: an audible voice needs a real pitch`);
  }
});

test('gravity: the axis that points up or down is the one you hear', () => {
  const flat: Voices = motionVoices('gravity', frameOf({ acc: [0, 0, 1] }), null);
  assert.ok(flat[2].gain > 0.2 && flat[0].gain < 0.02 && flat[1].gain < 0.02);
  const standing: Voices = motionVoices('gravity', frameOf({ acc: [0, -1, 0] }), null);
  assert.ok(standing[1].gain > 0.2 && standing[2].gain < 0.02);
  const flipped: Voices = motionVoices('gravity', frameOf({ acc: [0, 0, -1] }), null);
  assert.ok(flipped[2].freq < flat[2].freq, 'the other way up sounds lower');
});

test('magnitude: silent at 1 G, higher when shaken harder, low in free fall', () => {
  const rest: Voices = motionVoices('magnitude', frameOf(), null);
  assert.equal(loudness(rest), 0);
  const soft: Voices = motionVoices('magnitude', frameOf({ accMag: 2 }), null);
  const hard: Voices = motionVoices('magnitude', frameOf({ accMag: 5 }), null);
  const fall: Voices = motionVoices('magnitude', frameOf({ accMag: 0.05 }), null);
  assert.ok(soft[3].gain > 0.1 && hard[3].freq > soft[3].freq);
  assert.ok(fall[3].gain > 0.1 && fall[3].freq < soft[3].freq);
});

test('spin: silent at rest, one voice per axis, pitch follows the direction', () => {
  assert.equal(loudness(motionVoices('spin', frameOf({ gyroC: [2, -3, 1] }), null)), 0);
  const plus: Voices = motionVoices('spin', frameOf({ gyroC: [0, 0, 300] }), null);
  const minus: Voices = motionVoices('spin', frameOf({ gyroC: [0, 0, -300] }), null);
  const faster: Voices = motionVoices('spin', frameOf({ gyroC: [0, 0, 900] }), null);
  assert.ok(plus[2].gain > 0.1 && plus[0].gain === 0 && plus[1].gain === 0);
  assert.ok(plus[2].freq > minus[2].freq);
  assert.ok(faster[2].freq > plus[2].freq);
});

test('push, speed and angle follow their own quantity', () => {
  assert.equal(loudness(motionVoices('push', frameOf({ linMag: 0.01 }), null)), 0);
  const push: Voices = motionVoices('push', frameOf({ linMag: 0.5 }), null);
  const harder: Voices = motionVoices('push', frameOf({ linMag: 1.2 }), null);
  assert.ok(push[3].gain > 0.1 && harder[3].freq > push[3].freq);

  assert.equal(loudness(motionVoices('speed', frameOf({ travel: { moving: false, speed: 0.4 } }), null)), 0);
  const slow: Voices = motionVoices('speed', frameOf({ travel: { moving: true, speed: 0.2 } }), null);
  const fast: Voices = motionVoices('speed', frameOf({ travel: { moving: true, speed: 0.8 } }), null);
  assert.ok(slow[3].gain > 0.1 && fast[3].freq > slow[3].freq);

  assert.equal(loudness(motionVoices('angle', frameOf(), { angle: 0 })), 0);
  const quarter: Voices = motionVoices('angle', frameOf(), { angle: 90 });
  const half: Voices = motionVoices('angle', frameOf(), { angle: 180 });
  assert.ok(quarter[3].gain > 0.1);
  assert.ok(Math.abs(half[3].freq / motionVoices('angle', frameOf(), { angle: 0.0001 })[3].freq - 2) < 0.01, 'half a turn is one octave');
});

test('each demo motion is audible on its own step, and the resting demo is not', () => {
  const heard = (stepId: string, seconds: number) => {
    const step = STEPS.find((s: { id: string }) => s.id === stepId);
    const sim = createSimulator({ seed: 5 });
    sim.setScript(SCRIPT_FOR_STEP[stepId]);
    const pipeline = new MotionPipeline();
    const detector = step.mission ? createDetector(step.mission, createContext()) : null;
    let peak = 0;
    for (let i = 0; i < seconds * sim.rate; i++) {
      const sample = sim.next();
      const frame = pipeline.push(sample.acc, sample.gyro, sample.dt);
      detector?.update(frame);
      if (frame.t < 1) continue; // the filter is still settling
      peak = Math.max(peak, loudness(motionVoices(SONIFY_FOR_STEP[stepId], frame, detector?.state.info ?? null)));
    }
    return peak;
  };
  for (const id of ['a2', 'a3', 'a4', 'a5', 'b2', 'b3', 'b4', 'c2', 'c3']) assert.ok(heard(id, 8) > 0.1, `step ${id} should be audible`);
  assert.ok(heard('b1', 6) < 0.02, 'a gyro at rest is silent');
});
