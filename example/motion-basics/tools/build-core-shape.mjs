// Builds src/core-shape.js — the light mesh of the ORPHE CORE case that the 3D view draws — from the
// case's CAD model exported as a Wavefront OBJ (millimetres, three bodies: top panel, side windows,
// bottom shell; long edge along x with the logo end at −x, top towards +z).
//
//   node example/motion-basics/tools/build-core-shape.mjs <case.obj> [cell size in mm, default 1.5]
//
// The CAD file itself is not part of this repository. What is kept is a simplified outer surface:
//   1. vertices are merged on a grid ("vertex clustering"), each body on its own so that the edge of the
//      panel and the edge of the window next to it stay two clean lines: straight CAD edges survive
//      unchanged because their tessellation only has vertices at the ends, fillets become a few flat facets;
//   2. faces that cannot be seen from outside (where the bodies touch, inner walls) are removed;
//   3. the edges where the surface creases are listed with the faces on either side, so the view can
//      draw them as lines. (Where two bodies meet there is no shared edge: the outline covers that.)

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const [, , objPath, cellArg] = process.argv;
if (!objPath) {
  console.error('usage: node build-core-shape.mjs <case.obj> [cell mm]');
  process.exit(1);
}
const CELL = Number(cellArg) || 1.5;
const MATERIALS = ['panel', 'window', 'shell']; // order of the bodies in the CAD export
const CREASE_DEG = 50; // neighbouring faces that meet at more than this are separated by a drawn line

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]);
  return l > 1e-12 ? [v[0] / l, v[1] / l, v[2] / l] : null;
};

// ── 1. read ──────────────────────────────────────────────────────────────────────────────────────────
const source = [];
let faces = []; // [a, b, c, material, body]
let body = -1;
for (const line of readFileSync(objPath, 'utf8').split('\n')) {
  if (line.startsWith('v ')) source.push(line.trim().split(/\s+/).slice(1, 4).map(Number));
  else if (line.startsWith('g ')) body += 1;
  else if (line.startsWith('f ')) {
    if (body < 0) throw new Error('a face comes before the first body ("g" line)');
    // "v", "v/vt" or "v/vt/vn"; a negative number counts back from the vertices read so far
    const index = line.trim().split(/\s+/).slice(1).map((token) => {
      const n = parseInt(token, 10);
      return n < 0 ? source.length + n : n - 1;
    });
    if (index.some((n) => !(n >= 0 && n < source.length))) throw new Error(`bad face: ${line.trim()}`);
    for (let i = 1; i + 1 < index.length; i++) faces.push([index[0], index[i], index[i + 1], body, body]);
  }
}
if (body + 1 !== MATERIALS.length) throw new Error(`expected ${MATERIALS.length} bodies, found ${body + 1}`);

// ── 2. into the page's body frame: +x right edge, +y logo end, +z out of the logo face; origin at the centre ──
const lo = [Infinity, Infinity, Infinity];
const hi = [-Infinity, -Infinity, -Infinity];
for (const p of source) for (let k = 0; k < 3; k++) {
  lo[k] = Math.min(lo[k], p[k]);
  hi[k] = Math.max(hi[k], p[k]);
}
const mid = lo.map((v, k) => (v + hi[k]) / 2);
const points = source.map((p) => [p[1] - mid[1], -(p[0] - mid[0]), p[2] - mid[2]]); // a quarter turn about z
const size = hi.map((v, k) => v - lo[k]);
const half = [size[1] / 2, size[0] / 2, size[2] / 2];

const normalOf = (f, list = points) => unit(cross(sub(list[f[1]], list[f[0]]), sub(list[f[2]], list[f[0]])));
const centroidOf = (f, list = points) => [0, 1, 2].map((k) => (list[f[0]][k] + list[f[1]][k] + list[f[2]][k]) / 3);

// The round inlay in the middle of the top belongs to the window body but cannot be told apart from the
// panel on the product: its top becomes panel, and the hair-thin walls around it are dropped so that no
// line is drawn there.
const INLAY_RADIUS = half[0] * 0.5;
const inInlay = (p) => Math.hypot(p[0], p[1]) < INLAY_RADIUS && p[2] > 0;
faces = faces.filter((f) => {
  if (!inInlay(centroidOf(f))) return true;
  if ((normalOf(f)?.[2] ?? 0) <= 0.5) return false;
  f[3] = 0;
  return true;
});

// ── 3. merge vertices on a grid ───────────────────────────────────────────────────────────────────────
const cells = new Map();
const joined = new Map(); // "body:vertex" → cell
const cellOf = (vertex, bodyOf) => {
  const id = `${bodyOf}:${vertex}`;
  if (joined.has(id)) return joined.get(id);
  const p = points[vertex];
  const key = `${bodyOf}:${p.map((v) => Math.floor(v / CELL)).join(',')}`;
  let cell = cells.get(key);
  if (!cell) cells.set(key, (cell = { sum: [0, 0, 0], n: 0, index: cells.size }));
  for (let k = 0; k < 3; k++) cell.sum[k] += p[k];
  cell.n += 1;
  joined.set(id, cell.index);
  return cell.index;
};
faces = faces.map((f) => [cellOf(f[0], f[4]), cellOf(f[1], f[4]), cellOf(f[2], f[4]), f[3]]);
// rounded here to what is written out (1/100 mm), so that everything below sees the final shape
let verts = [...cells.values()].map((cell) => cell.sum.map((v) => Math.round((v / cell.n) * 100) / 100));
const seen = new Set();
faces = faces
  .filter((f) => {
    if (f[0] === f[1] || f[1] === f[2] || f[2] === f[0] || !normalOf(f, verts)) return false;
    const low = Math.min(f[0], f[1], f[2]);
    const turned = f[0] === low ? [f[0], f[1], f[2]] : f[1] === low ? [f[1], f[2], f[0]] : [f[2], f[0], f[1]];
    const key = turned.join(',');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

// ── 4. drop what cannot be seen from outside ──────────────────────────────────────────────────────────
// A face is kept when it can be seen from outside: straight along its normal, or from at least two of
// sixteen slanted directions (one alone may be a ray slipping through the seam between two bodies).
const EDGE = 1e-6; // a ray that grazes the edge of a triangle counts as hitting it
function hits(origin, dir, skip) {
  for (let i = 0; i < faces.length; i++) {
    if (i === skip) continue;
    const [a, b, c] = [verts[faces[i][0]], verts[faces[i][1]], verts[faces[i][2]]];
    const e1 = sub(b, a), e2 = sub(c, a);
    const h = cross(dir, e2);
    const det = dot(e1, h);
    if (Math.abs(det) < 1e-12) continue;
    const s = sub(origin, a);
    const u = dot(s, h) / det;
    if (u < -EDGE || u > 1 + EDGE) continue;
    const q = cross(s, e1);
    const v = dot(dir, q) / det;
    if (v < -EDGE || u + v > 1 + EDGE) continue;
    if (dot(e2, q) / det > 1e-4) return true;
  }
  return false;
}
const visible = faces.map((f, i) => {
  const n = normalOf(f, verts);
  const c = centroidOf(f, verts);
  const origin = [c[0] + n[0] * 0.02, c[1] + n[1] * 0.02, c[2] + n[2] * 0.02];
  const side = unit(cross(n, Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
  const other = cross(n, side);
  const rays = [n];
  for (const tilt of [0.5, 1.2]) {
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 2 * Math.PI;
      rays.push(unit([0, 1, 2].map((j) => n[j] + tilt * (Math.cos(a) * side[j] + Math.sin(a) * other[j]))));
    }
  }
  if (!hits(origin, rays[0], i)) return true;
  let free = 0;
  for (let k = 1; k < rays.length && free < 2; k++) if (!hits(origin, rays[k], i)) free += 1;
  return free >= 2;
});
faces = faces.filter((_, i) => visible[i]);

// ── 5. renumber, find the edges ───────────────────────────────────────────────────────────────────────
const renumber = new Map();
for (const f of faces) for (let k = 0; k < 3; k++) {
  if (!renumber.has(f[k])) renumber.set(f[k], renumber.size);
  f[k] = renumber.get(f[k]);
}
const kept = [];
for (const [from, to] of renumber) kept[to] = verts[from];
verts = kept;

const edgeMap = new Map();
faces.forEach((f, i) => {
  for (let k = 0; k < 3; k++) {
    const a = f[k], b = f[(k + 1) % 3];
    const key = a < b ? `${a},${b}` : `${b},${a}`;
    const edge = edgeMap.get(key) ?? { a: Math.min(a, b), b: Math.max(a, b), faces: [] };
    edge.faces.push(i);
    edgeMap.set(key, edge);
  }
});
const cosCrease = Math.cos((CREASE_DEG * Math.PI) / 180);
const edges = []; // only the ones worth a line: a crease with a face on both sides
for (const edge of edgeMap.values()) {
  if (edge.faces.length !== 2) continue; // an open edge is where a hidden face was removed: nothing to see
  const [f1, f2] = edge.faces;
  if (inInlay(verts[edge.a]) && inInlay(verts[edge.b])) continue;
  if (dot(normalOf(faces[f1], verts), normalOf(faces[f2], verts)) < cosCrease) edges.push([edge.a, edge.b, f1, f2]);
}

// The logo and the ▽ are printed on the flat middle of the top panel: its plane, from the faces around the centre.
const top = faces.filter((f) => f[3] === 0 && normalOf(f, verts)[2] > 0.99 && Math.abs(centroidOf(f, verts)[0]) < half[0] * 0.45);
if (!top.length) throw new Error('no top panel found');
let area = 0;
const topNormal = [0, 0, 0];
const topPoint = [0, 0, 0];
for (const f of top) {
  const raw = cross(sub(verts[f[1]], verts[f[0]]), sub(verts[f[2]], verts[f[0]]));
  const a = Math.hypot(...raw) / 2;
  const c = centroidOf(f, verts);
  for (let k = 0; k < 3; k++) {
    topNormal[k] += raw[k] / 2;
    topPoint[k] += c[k] * a;
  }
  area += a;
}
const printNormal = unit(topNormal);
const printPoint = topPoint.map((v) => v / area);
const printHeight = dot(printNormal, printPoint) / printNormal[2]; // z of the print plane above the centre

// ── 6. write ──────────────────────────────────────────────────────────────────────────────────────────
const r2 = (v) => Math.round(v * 100) / 100;
const r4 = (v) => Math.round(v * 10000) / 10000;
const rows = (list, perLine) => {
  const out = [];
  for (let i = 0; i < list.length; i += perLine) out.push(`  ${list.slice(i, i + perLine).join(', ')},`);
  return out.join('\n');
};
const text = `// Generated by tools/build-core-shape.mjs from the CAD model of the ORPHE CORE case — do not edit by hand.
// A simplified outer surface (vertices merged on a ${CELL} mm grid), in the page's body frame:
// +x right edge, +y logo end, +z out of the logo face, origin at the centre of the case. Lengths in mm.

/** Half the outer size of the case: width, length, thickness [mm]. */
export const CORE_HALF = Object.freeze([${half.map(r2).join(', ')}]);

/** Surface kinds, indexed by the fourth number of each face. */
export const CORE_MATERIALS = Object.freeze(${JSON.stringify(MATERIALS)});

/** The plane the logo and the ▽ are printed on: unit normal and height above the centre [mm]. */
export const CORE_PRINT = Object.freeze({ normal: Object.freeze([${printNormal.map(r4).join(', ')}]), height: ${r2(printHeight)} });

/** x, y, z of each vertex [1/100 mm]. */
export const CORE_VERTICES = new Int16Array([
${rows(verts.flat().map((v) => Math.round(v * 100)), 24)}
]);

/** Triangles, counter-clockwise seen from outside: three vertex numbers and the material. */
export const CORE_FACES = new Uint16Array([
${rows(faces.flat(), 32)}
]);

/** Edges where the surface creases: two vertex numbers and the faces on either side. */
export const CORE_EDGES = new Uint16Array([
${rows(edges.flat(), 32)}
]);
`;
const target = fileURLToPath(new URL('../src/core-shape.js', import.meta.url));
writeFileSync(target, text);
console.log(`${target}: ${verts.length} vertices, ${faces.length} faces, ${edges.length} crease edges, ${(text.length / 1024).toFixed(1)} kB`);
console.log(`half size ${half.map(r2).join(' × ')} mm; print plane normal ${printNormal.map(r4).join(', ')}, height ${r2(printHeight)} mm`);
