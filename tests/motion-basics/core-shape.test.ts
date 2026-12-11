import assert from 'node:assert/strict';
import test from 'node:test';

const base = new URL('../../example/motion-basics/src/', import.meta.url);
const { CORE_EDGES, CORE_FACES, CORE_HALF, CORE_MATERIALS, CORE_PRINT, CORE_VERTICES } = await import(new URL('core-shape.js', base).href);

type Vec = [number, number, number];
const point = (n: number): Vec => [CORE_VERTICES[n * 3] / 100, CORE_VERTICES[n * 3 + 1] / 100, CORE_VERTICES[n * 3 + 2] / 100];
const vertexCount = CORE_VERTICES.length / 3;
const faceCount = CORE_FACES.length / 4;
const face = (n: number) => ({ a: CORE_FACES[n * 4], b: CORE_FACES[n * 4 + 1], c: CORE_FACES[n * 4 + 2], material: CORE_FACES[n * 4 + 3] });
const sub = (p: Vec, q: Vec): Vec => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
const cross = (p: Vec, q: Vec): Vec => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];

test('the case is the size of an ORPHE CORE and centred on the origin', () => {
  assert.deepEqual([...CORE_HALF].map((v) => Math.round(v * 2)), [29, 45, 14], 'width × length × thickness [mm]');
  for (let k = 0; k < 3; k++) {
    let low = Infinity;
    let high = -Infinity;
    for (let n = 0; n < vertexCount; n++) {
      const value = point(n)[k] ?? 0;
      low = Math.min(low, value);
      high = Math.max(high, value);
    }
    assert.ok(high <= CORE_HALF[k] + 0.01 && low >= -CORE_HALF[k] - 0.01, `axis ${k} stays inside the outer size`);
    assert.ok(high > CORE_HALF[k] - 1.5 && low < -CORE_HALF[k] + 1.5, `axis ${k} reaches the outer size (merging vertices rounds the corners a little)`);
  }
});

test('faces and edges refer to things that exist', () => {
  assert.equal(CORE_VERTICES.length % 3, 0);
  assert.equal(CORE_FACES.length % 4, 0);
  assert.equal(CORE_EDGES.length % 4, 0);
  assert.ok(faceCount > 200 && faceCount < 2000, `${faceCount} faces: enough for the shape, few enough for a 2D canvas`);
  for (let n = 0; n < faceCount; n++) {
    const f = face(n);
    assert.ok(f.a < vertexCount && f.b < vertexCount && f.c < vertexCount && f.a !== f.b && f.b !== f.c && f.c !== f.a, `face ${n}`);
    assert.ok(f.material < CORE_MATERIALS.length, `face ${n} material`);
  }
  for (let n = 0; n < CORE_EDGES.length; n += 4) {
    assert.ok(CORE_EDGES[n] < vertexCount && CORE_EDGES[n + 1] < vertexCount, `edge ${n / 4} vertices`);
    assert.ok(CORE_EDGES[n + 2] < faceCount && CORE_EDGES[n + 3] < faceCount && CORE_EDGES[n + 2] !== CORE_EDGES[n + 3], `edge ${n / 4} faces`);
  }
});

test('faces are wound to face outwards, and every material is used', () => {
  let outward = 0;
  let total = 0;
  const used = new Set<number>();
  for (let n = 0; n < faceCount; n++) {
    const f = face(n);
    const [a, b, c] = [point(f.a), point(f.b), point(f.c)];
    const normal = cross(sub(b, a), sub(c, a));
    const area = Math.hypot(...normal) / 2;
    const centre: Vec = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3];
    // away from the middle of the case, measured in units of its half size so the flat faces count properly
    const away = normal[0] * (centre[0] / CORE_HALF[0]) + normal[1] * (centre[1] / CORE_HALF[1]) + normal[2] * (centre[2] / CORE_HALF[2]);
    total += area;
    if (away > 0) outward += area;
    used.add(f.material);
  }
  assert.ok(outward / total > 0.9, `${Math.round((outward / total) * 100)} % of the surface faces outwards`);
  assert.equal(used.size, CORE_MATERIALS.length);
});

test('the logo is printed on the top panel, which is almost level', () => {
  assert.ok(CORE_PRINT.normal[2] > 0.99, 'the print plane faces up');
  assert.ok(Math.abs(Math.hypot(...CORE_PRINT.normal) - 1) < 1e-3, 'unit normal');
  assert.ok(CORE_PRINT.height > CORE_HALF[2] - 2 && CORE_PRINT.height <= CORE_HALF[2], `height ${CORE_PRINT.height} mm is just under the top`);
});
