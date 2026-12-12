// The 3D view: a drawing of the CORE that follows the real one, with its sensor axes, the measured
// acceleration as an arrow and the measured rotation as arcs on three rings.
//
// Drawn on a 2D canvas with a parallel (orthographic) projection, so no WebGL or library is needed:
// the case is a small mesh made from its CAD model (core-shape.js) whose visible triangles are painted
// far to near, and the logo is painted through an affine transform.
//
// Frames: "world" has +Z up; the view looks from the front and above (+Y is away from the viewer).

import { DEG, clamp, cross, dot, len, qrot, scale, sub, toBody, toSensor, unit } from './vec.js';
import { palette, withAlpha } from './theme.js';
import { CORE_EDGES, CORE_FACES, CORE_HALF, CORE_MATERIALS, CORE_PRINT, CORE_VERTICES } from './core-shape.js';

export const AXIS_NAMES = Object.freeze(['X', 'Y', 'Z']);

const HALF = CORE_HALF; // half size of the case [mm]: width, length, thickness
const CAM_AZ = -24 * DEG;
// "Reset heading" shows the case the way it lies in front of the person: the ▽ pointing away from them, which is
// up the screen. Exactly straight away would hide the Y arrow behind the Z arrow (a flat arrow pointing away and
// an arrow pointing up are the same line on screen), so the ▽ keeps a small turn to the left.
const RESET_TURN = 10 * DEG;
const AWAY = Math.PI / 2 - CAM_AZ + RESET_TURN;
const REST_HEADING = AWAY + Math.PI / 2; // the same pose for the drawing shown before any data arrives
const CAM_EL = 32 * DEG;
const GROUND_Z = -26; // desk surface, relative to the middle of the view [mm]
const VIEW_RADIUS = 76; // world radius that must fit in the canvas [mm]
const RING_RADIUS = 39;
const OFFSET_SCALE = 170; // demo motion: metres → mm on screen (shrunk so a 30 cm slide fits)
const LIGHT = unit([-0.45, -0.55, 0.7]);
// The case is black whatever the page theme: matte panel, smoky translucent windows, lower shell.
const SURFACE = { panel: [50, 54, 64], window: [74, 83, 101], shell: [39, 42, 51] };
const CASE_LINE = 'rgb(122, 128, 141)'; // outline (opaque: it is built from overlapping strokes)
const CASE_CREASE = 'rgba(255, 255, 255, 0.13)'; // where two surfaces meet
const PRINT = 'rgba(255, 255, 255, 0.92)'; // logo and ▽
const SOFT_COS = Math.cos(50 * DEG); // faces meeting at less than this angle are shaded as one curved surface

/** The mesh in the case's own frame (+x right edge, +y logo end, +z out of the logo face) [mm]. */
const MESH = (() => {
  const points = [];
  for (let i = 0; i < CORE_VERTICES.length; i += 3) points.push([CORE_VERTICES[i] / 100, CORE_VERTICES[i + 1] / 100, CORE_VERTICES[i + 2] / 100]);
  const faces = [];
  for (let i = 0; i < CORE_FACES.length; i += 4) {
    const a = CORE_FACES[i], b = CORE_FACES[i + 1], c = CORE_FACES[i + 2];
    const material = CORE_FACES[i + 3];
    const normal = unit(cross(sub(points[b], points[a]), sub(points[c], points[a]))) ?? [0, 0, 1];
    faces.push({ a, b, c, normal, shading: normal, material });
  }
  // Shading uses a normal averaged with the neighbours across every soft edge (twice), so the few flat
  // facets a rounded corner is made of read as one curved surface. Flat areas and real creases are unchanged.
  const sides = new Map();
  faces.forEach((face, n) => {
    for (const [p, q] of [[face.a, face.b], [face.b, face.c], [face.c, face.a]]) {
      const key = p < q ? p * 65536 + q : q * 65536 + p;
      sides.set(key, [...(sides.get(key) ?? []), n]);
    }
  });
  const soft = faces.map(() => []);
  for (const pair of sides.values()) {
    if (pair.length !== 2) continue;
    const [one, other] = [faces[pair[0]], faces[pair[1]]];
    if (one.material !== other.material || dot(one.normal, other.normal) < SOFT_COS) continue;
    soft[pair[0]].push(pair[1]);
    soft[pair[1]].push(pair[0]);
  }
  for (let pass = 0; pass < 2; pass++) {
    const next = faces.map((face, n) => unit(soft[n].reduce((sum, m) => [sum[0] + faces[m].shading[0], sum[1] + faces[m].shading[1], sum[2] + faces[m].shading[2]], face.shading)) ?? face.normal);
    faces.forEach((face, n) => { face.shading = next[n]; });
  }
  const edges = [];
  for (let i = 0; i < CORE_EDGES.length; i += 4) edges.push({ a: CORE_EDGES[i], b: CORE_EDGES[i + 1], f1: CORE_EDGES[i + 2], f2: CORE_EDGES[i + 3] });
  return { points, faces, edges };
})();
// the printed marks lie on the top panel, which leans a little: height change per mm along x and y
const PRINT_SLOPE = [-CORE_PRINT.normal[0] / CORE_PRINT.normal[2], -CORE_PRINT.normal[1] / CORE_PRINT.normal[2]];

/** A vector given in the case's frame, expressed with the case's three axes as they stand in the view. */
const along = (basis, v) => [0, 1, 2].map((i) => v[0] * basis[0][i] + v[1] * basis[1][i] + v[2] * basis[2][i]);

/** Arrow length [mm] for an acceleration: linear up to 1.5 G, then compressed so 16 G still fits. */
const accLength = (g) => 24 * Math.min(g, 1.5) + 7 * Math.log2(Math.max(1, g / 1.5));
const linLength = (g) => Math.min(70, g * 70);
const END_ON = 0.93; // an arrow this parallel to the line of sight is drawn as ⊙ / ⊗

export function createScene(canvas) {
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = 1;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    if (rect.width === width && rect.height === height && nextDpr === dpr) return;
    width = rect.width;
    height = rect.height;
    dpr = nextDpr;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
  }

  const cosA = Math.cos(CAM_AZ), sinA = Math.sin(CAM_AZ), cosE = Math.cos(CAM_EL), sinE = Math.sin(CAM_EL);
  let px = 1; // pixels per mm
  let cx = 0;
  let cy = 0;

  /** world direction [mm] → [screen dx, screen dy, depth towards the viewer] */
  function projectDir(v) {
    const x = v[0] * cosA - v[1] * sinA;
    const y = v[0] * sinA + v[1] * cosA;
    return [x * px, -(v[2] * cosE + y * sinE) * px, v[2] * sinE - y * cosE];
  }
  const project = (v) => {
    const d = projectDir(v);
    return [cx + d[0], cy + d[1], d[2]];
  };

  function line(a, b, color, widthPx, dash) {
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.strokeStyle = color;
    ctx.lineWidth = widthPx;
    ctx.setLineDash(dash ?? []);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function arrowHead(tip, from, color, size) {
    const dx = tip[0] - from[0], dy = tip[1] - from[1];
    const n = Math.hypot(dx, dy) || 1;
    const ux = dx / n, uy = dy / n;
    ctx.beginPath();
    ctx.moveTo(tip[0] + ux * size * 0.35, tip[1] + uy * size * 0.35);
    ctx.lineTo(tip[0] - ux * size - uy * size * 0.55, tip[1] - uy * size + ux * size * 0.55);
    ctx.lineTo(tip[0] - ux * size + uy * size * 0.55, tip[1] - uy * size - ux * size * 0.55);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  /**
   * An arrow between two projected points. `depth` is how much of its direction points at the viewer
   * (−1…1): seen end-on it becomes the textbook ⊙ (towards you) / ⊗ (away).
   */
  function arrow(a, b, color, widthPx, depth) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const towards = depth >= 0;
    let head = widthPx * 2.6 + 4;
    if (Math.abs(depth) > END_ON) {
      ctx.beginPath();
      ctx.arc(b[0], b[1], head * 0.7, 0, 2 * Math.PI);
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.5, widthPx * 0.6);
      ctx.stroke();
      if (towards) {
        ctx.beginPath();
        ctx.arc(b[0], b[1], head * 0.22, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
      } else {
        const r = head * 0.42;
        line([b[0] - r, b[1] - r], [b[0] + r, b[1] + r], color, 1.5);
        line([b[0] - r, b[1] + r], [b[0] + r, b[1] - r], color, 1.5);
      }
      return;
    }
    if (length < 4) return;
    head = Math.min(head, length / 1.1); // a short arrow keeps its shape with a smaller head
    const ux = (b[0] - a[0]) / length, uy = (b[1] - a[1]) / length;
    ctx.lineCap = 'round';
    line(a, [b[0] - ux * head * 0.8, b[1] - uy * head * 0.8], color, widthPx);
    ctx.lineCap = 'butt';
    arrowHead(b, a, color, head);
  }

  function pill(text, at, color, textColor = palette().onAccent) {
    ctx.font = '600 13px -apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", sans-serif';
    const w = ctx.measureText(text).width + 14;
    const x = clamp(at[0] - w / 2, 4, width - w - 4);
    const y = clamp(at[1] - 11, 4, height - 26);
    ctx.beginPath();
    ctx.roundRect(x, y, w, 22, 11);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + 11.5);
  }

  function hull(points) {
    const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const build = (list) => {
      const out = [];
      for (const p of list) {
        while (out.length >= 2 && turn(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
        out.push(p);
      }
      out.pop();
      return out;
    };
    return [...build(pts), ...build(pts.reverse())];
  }

  function drawGround(outline, lift) {
    const ring = [];
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * 2 * Math.PI;
      ring.push(project([Math.cos(a) * 110, Math.sin(a) * 110, GROUND_Z]));
    }
    ctx.save();
    ctx.beginPath();
    ring.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    const mid = project([0, 0, GROUND_Z]);
    const glow = ctx.createRadialGradient(mid[0], mid[1], 0, mid[0], mid[1], 110 * px);
    glow.addColorStop(0, palette().groundNear);
    glow.addColorStop(1, palette().groundFar);
    ctx.fillStyle = glow;
    ctx.fill();
    ctx.clip();
    for (let g = -120; g <= 120; g += 20) {
      line(project([g, -125, GROUND_Z]), project([g, 125, GROUND_Z]), palette().groundGrid, 1);
      line(project([-125, g, GROUND_Z]), project([125, g, GROUND_Z]), palette().groundGrid, 1);
    }
    // shadow straight below the case
    const shadow = hull(outline.map((p) => project([p[0], p[1], GROUND_Z])));
    ctx.beginPath();
    shadow.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.filter = `blur(${Math.round(4 + lift * 0.08)}px)`;
    ctx.fillStyle = `rgba(0, 0, 0, ${palette().shadow * (1 - clamp(lift / 200) * 0.6)})`;
    ctx.fill();
    ctx.filter = 'none';
    ctx.restore();
  }

  // brightness comes in a few dozen steps, so the colour strings are made once and reused
  const SHADES = 40;
  const shades = new Map();
  function shade(material, brightness) {
    const level = Math.round(clamp(brightness, 0, 1.6) * SHADES);
    const key = material * 100 + level;
    let colour = shades.get(key);
    if (!colour) {
      const base = SURFACE[CORE_MATERIALS[material]];
      const b = level / SHADES;
      colour = `rgb(${Math.round(base[0] * b)}, ${Math.round(base[1] * b)}, ${Math.round(base[2] * b)})`;
      shades.set(key, colour);
    }
    return colour;
  }

  // The case is painted in overlapping layers, so it cannot simply be drawn half transparent: while
  // nothing has been received yet it is painted opaque on a spare canvas, which is then laid over the view.
  let spare = null;
  let nameWidth = 0; // measured width of the printed name

  /**
   * Paints the case: its outline, the triangles that face the viewer from far to near, the creases, and
   * what is printed on the top panel.
   * @param {CanvasRenderingContext2D} ctx  where to paint (the view, or the spare canvas)
   * @param {number[][]} world  the mesh's points in the view frame (see `render`)
   */
  function drawCase(ctx, centre, basis, world, dim) {
    const screen = world.map(project);
    // the line of sight and the light, seen from the case: one dot product per face instead of turning each normal
    const sight = basis.map((axis) => projectDir(axis)[2]);
    const light = basis.map((axis) => dot(axis, LIGHT));
    const facing = new Array(MESH.faces.length);
    const visible = [];
    MESH.faces.forEach((face, i) => {
      facing[i] = dot(face.normal, sight) > 1e-4;
      if (!facing[i]) return;
      visible.push({ face, depth: screen[face.a][2] + screen[face.b][2] + screen[face.c][2], light: 0.62 + 0.55 * Math.max(0, dot(face.shading, light)) });
    });
    visible.sort((p, q) => p.depth - q.depth);
    const trace = (face) => {
      ctx.moveTo(screen[face.a][0], screen[face.a][1]);
      ctx.lineTo(screen[face.b][0], screen[face.b][1]);
      ctx.lineTo(screen[face.c][0], screen[face.c][1]);
      ctx.closePath();
    };
    ctx.save();
    ctx.lineJoin = 'round';
    // outline: every triangle stroked wide in one colour; the fills that follow leave only the rim showing
    ctx.beginPath();
    for (const { face } of visible) trace(face);
    ctx.strokeStyle = CASE_LINE;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.lineWidth = 0.9; // each triangle is also stroked in its own colour, which closes the hairline gaps between neighbours
    for (const { face, light } of visible) {
      const colour = shade(face.material, light * (dim ? 0.8 : 1));
      ctx.beginPath();
      trace(face);
      ctx.fillStyle = colour;
      ctx.strokeStyle = colour;
      ctx.fill();
      ctx.stroke();
    }
    // creases between two surfaces that are both in view
    ctx.beginPath();
    for (const edge of MESH.edges) {
      if (!facing[edge.f1] || !facing[edge.f2]) continue;
      ctx.moveTo(screen[edge.a][0], screen[edge.a][1]);
      ctx.lineTo(screen[edge.b][0], screen[edge.b][1]);
    }
    ctx.strokeStyle = CASE_CREASE;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // logo, name and ▽ on the top panel: print coordinates are millimetres, +y towards the logo end
    if (dot(CORE_PRINT.normal, sight) <= 0.02) return;
    const u = projectDir(along(basis, [1, 0, PRINT_SLOPE[0]]));
    const v = projectDir(along(basis, [0, 1, PRINT_SLOPE[1]]));
    const origin = project(along(basis, [0, 0, CORE_PRINT.height]).map((x, i) => x + centre[i]));
    ctx.save();
    ctx.transform(u[0], u[1], v[0], v[1], origin[0], origin[1]);
    ctx.scale(1, -1); // text and marks are authored with +y down
    ctx.strokeStyle = PRINT;
    ctx.fillStyle = PRINT;
    ctx.lineWidth = 0.8;
    ctx.lineCap = 'butt';
    // logo mark: two facing brackets
    ctx.beginPath();
    ctx.moveTo(-0.75, -16.5);
    ctx.lineTo(-2.2, -16.5);
    ctx.arcTo(-3.5, -16.5, -3.5, -15, 1.3);
    ctx.arcTo(-3.5, -13.4, -2.2, -13.4, 1.3);
    ctx.lineTo(-0.75, -13.4);
    ctx.moveTo(0.75, -16.5);
    ctx.lineTo(2.2, -16.5);
    ctx.arcTo(3.5, -16.5, 3.5, -15, 1.3);
    ctx.arcTo(3.5, -13.4, 2.2, -13.4, 1.3);
    ctx.lineTo(0.75, -13.4);
    ctx.stroke();
    // the name, set to its printed width whatever font the system has
    ctx.font = '600 2.7px -apple-system, "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const name = 'O R P H E';
    nameWidth ||= Math.max(1, ctx.measureText(name).width);
    ctx.save();
    ctx.translate(0, -10.7);
    ctx.scale(11 / nameWidth, 1);
    ctx.fillText(name, 0, 0);
    ctx.restore();
    // ▽ near the other end: the sensor's +Y points the way it points
    ctx.beginPath();
    ctx.moveTo(-1, 18.1);
    ctx.lineTo(1, 18.1);
    ctx.lineTo(0, 19.9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /**
   * @param {object} s
   * @param {number[]|null} s.q          sensor → world attitude (null: nothing received yet)
   * @param {object} s.axes              sensor ↔ case mapping (vec.parseAxes)
   * @param {number} s.heading           rotation about the vertical applied for display [rad]
   * @param {number[]|null} s.acc        [G] sensor frame
   * @param {number[]|null} s.gyro       [deg/s] sensor frame
   * @param {number[]|null} s.lin        acceleration without gravity [G], sensor frame
   * @param {number[]|null} s.offset     position of the virtual device [m], world
   * @param {number} [s.hover]           height above the desk [mm]
   * @param {{axes?: boolean, acc?: boolean, lin?: boolean, rings?: boolean, up?: boolean}} s.show
   * @param {number[]|null} [s.ghost]    a reference attitude, drawn as a dashed outline of the case
   * @param {{axis: number[], angle: number}|null} [s.rotation]  the single turn from the reference to the
   *                                     present attitude: its axis (sensor frame) and angle [deg]
   * @param {{up: string}} s.labels
   */
  function render(s) {
    const P = palette();
    resize();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    px = (Math.min(width, height) / 2 / VIEW_RADIUS) * 0.98;
    cx = width / 2;
    cy = height / 2 + 4 * px;

    // before any data arrives the case lies flat, logo up, ▽ pointing away from the viewer
    const heading = s.q ? s.heading : REST_HEADING;
    const cosH = Math.cos(heading), sinH = Math.sin(heading);
    const turn = (v) => [v[0] * cosH - v[1] * sinH, v[0] * sinH + v[1] * cosH, v[2]];
    const toView = s.q ? (sensorVec) => turn(qrot(s.q, sensorVec)) : (sensorVec) => turn(toBody(s.axes, sensorVec));
    const basis = [0, 1, 2].map((k) => toView(toSensor(s.axes, [k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0])));
    const sensor = [0, 1, 2].map((i) => toView([i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0]));
    // the lowest point of the case rests on the desk; `hover` lifts it while it is being handled
    const turned = MESH.points.map((p) => along(basis, p));
    const reach = -turned.reduce((lowest, p) => Math.min(lowest, p[2]), 0);
    // the virtual device moves in the same turned frame as its drawing, so a slide runs along the axis that reads it
    const centre = s.offset ? turn(scale(s.offset, OFFSET_SCALE)) : [0, 0, 0];
    centre[2] += GROUND_Z + reach + (s.hover ?? 0);
    const world = turned.map((p) => [p[0] + centre[0], p[1] + centre[1], p[2] + centre[2]]);
    drawGround(world, centre[2] - reach - GROUND_Z);

    const centre2d = project(centre);
    const at = (v) => {
      const d = projectDir(v);
      return [centre2d[0] + d[0], centre2d[1] + d[1], d[2]];
    };
    /** Distance from the centre to the surface of the case along a view-frame direction. */
    const exit = (dir) => Math.min(...[0, 1, 2].map((k) => HALF[k] / Math.max(1e-6, Math.abs(dot(dir, basis[k])))));

    const back = [];
    const front = [];
    const labels = [];

    if (s.show.up) {
      back.push(() => line(at([0, 0, 0]), at([0, 0, 66]), P.guide, 1, [4, 5]));
      labels.push(() => {
        const p = at([0, 0, 71]);
        ctx.font = '12px -apple-system, "Hiragino Sans", sans-serif';
        ctx.fillStyle = P.guideText;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`↑ ${s.labels.up}`, p[0], p[1]);
      });
    }

    if (s.ghost && s.q) {
      const ghostBasis = [0, 1, 2].map((k) => turn(qrot(s.ghost, toSensor(s.axes, [k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0]))));
      const ghostCorner = (n) => project([0, 1, 2].map((i) => centre[i]
        + (n & 1 ? 1 : -1) * HALF[0] * ghostBasis[0][i] + (n & 2 ? 1 : -1) * HALF[1] * ghostBasis[1][i] + (n & 4 ? 1 : -1) * HALF[2] * ghostBasis[2][i]));
      back.push(() => {
        for (let n = 0; n < 8; n++) {
          for (const bit of [1, 2, 4]) if (!(n & bit)) line(ghostCorner(n), ghostCorner(n | bit), P.ghost, 1.2, [5, 4]);
        }
      });
    }

    if (s.rotation && s.q) {
      const dir = unit(toView(s.rotation.axis));
      if (dir) {
        const reach2 = 54;
        const ink = P.ink;
        // the whole axis behind the case, and again in front of it for the half that points at the viewer
        back.push(() => line(at(scale(dir, -reach2)), at(scale(dir, reach2)), ink, 2));
        const near = projectDir(dir)[2] >= 0 ? 1 : -1;
        front.push(() => line(at(scale(dir, near * exit(dir))), at(scale(dir, near * reach2)), ink, 2));
        labels.push(() => {
          const tip = at(scale(dir, near * reach2));
          pill(`${Math.round(s.rotation.angle)}°`, [tip[0], tip[1] - 16], ink);
        });
      }
    }

    if (s.show.rings) {
      for (let i = 0; i < 3; i++) {
        const a = sensor[(i + 1) % 3];
        const b = sensor[(i + 2) % 3];
        const point = (theta) => at([0, 1, 2].map((n) => RING_RADIUS * (Math.cos(theta) * a[n] + Math.sin(theta) * b[n])));
        const rate = s.gyro ? s.gyro[i] : 0;
        const active = Math.abs(rate) > 12;
        const strokeArc = (from, to, color, w, layerOf) => {
          const steps = Math.max(2, Math.ceil(Math.abs(to - from) / (Math.PI / 36)));
          for (let n = 0; n < steps; n++) {
            const p0 = point(from + ((to - from) * n) / steps);
            const p1 = point(from + ((to - from) * (n + 1)) / steps);
            layerOf((p0[2] + p1[2]) / 2).push(() => line(p0, p1, color, w));
          }
        };
        const layer = (depth) => (depth < 0 ? back : front);
        strokeArc(0, 2 * Math.PI, withAlpha(P.axis[i], active ? 0.42 : 0.26), 1.5, layer);
        if (active) {
          const span = Math.sign(rate) * clamp(Math.abs(rate) / 420, 0.12, 1) * 1.55 * Math.PI;
          ctx.lineCap = 'round';
          strokeArc(0, span, P.axis[i], 4.5, layer);
          const tip = point(span);
          const before = point(span - Math.sign(rate) * 0.12);
          layer(tip[2]).push(() => arrowHead(tip, before, P.axis[i], 13));
        }
      }
    }

    if (s.show.axes) {
      for (let i = 0; i < 3; i++) {
        const dir = sensor[i];
        const start = exit(dir);
        const tip = at(scale(dir, start + 24));
        const from = tip[2] >= 0 ? at(scale(dir, start)) : at([0, 0, 0]);
        (tip[2] >= 0 ? front : back).push(() => arrow(from, tip, P.axis[i], 3, projectDir(dir)[2]));
        labels.push(() => {
          const p = at(scale(dir, start + 33));
          ctx.beginPath();
          ctx.arc(p[0], p[1], 10, 0, 2 * Math.PI);
          ctx.fillStyle = P.axis[i];
          ctx.fill();
          ctx.font = '700 12px -apple-system, "Segoe UI", sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(AXIS_NAMES[i], p[0], p[1] + 0.5);
        });
      }
    }

    // A measured vector grows out of the surface of the case, so its visible length means the same
    // thing whichever way the case is turned.
    const vector = (sensorVec, lengthOf, color, text, quietBelow = 0) => {
      const magnitude = len(sensorVec);
      const dir = unit(toView(sensorVec));
      if (!dir) return;
      const start = exit(dir);
      const length = lengthOf(magnitude);
      const tip = at(scale(dir, start + length));
      if (length > 1.5) {
        const from = tip[2] >= 0 ? at(scale(dir, start)) : at([0, 0, 0]);
        (tip[2] >= 0 ? front : back).push(() => arrow(from, tip, color, 5.5, projectDir(dir)[2]));
      }
      if (quietBelow && magnitude < quietBelow) return;
      // beside the tip, not beyond it: at rest the arrow lies along a sensor axis whose own label sits there
      labels.push(() => pill(text, [tip[0] + 46, tip[1] - 2], color));
    };
    if (s.show.acc && s.acc) vector(s.acc, accLength, P.acc, `${len(s.acc).toFixed(2)} G`);
    if (s.show.lin && s.lin) vector(s.lin, linLength, P.lin, `${len(s.lin).toFixed(2)} G`, 0.08);

    ctx.globalAlpha = s.q ? 1 : 0.55;
    for (const draw of back) draw();
    if (s.q) {
      drawCase(ctx, centre, basis, world, false);
    } else {
      spare ??= document.createElement('canvas');
      if (spare.width !== canvas.width || spare.height !== canvas.height) {
        spare.width = canvas.width;
        spare.height = canvas.height;
      }
      const layer = spare.getContext('2d');
      layer.setTransform(dpr, 0, 0, dpr, 0, 0);
      layer.clearRect(0, 0, width, height);
      drawCase(layer, centre, basis, world, true);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(spare, 0, 0); // with the 0.55 set above
      ctx.restore();
    }
    for (const draw of front) draw();
    ctx.lineCap = 'butt';
    for (const draw of labels) draw();
    ctx.globalAlpha = 1;
  }

  /** Heading that makes the ▽ end of the case point away from the viewer (see AWAY), for the attitude q. */
  function headingFor(q, axes) {
    const mark = qrot(q, toSensor(axes, [0, -1, 0])); // the ▽ is printed at the case's −y end
    if (Math.hypot(mark[0], mark[1]) < 0.35) return null; // standing on end: the heading is not defined
    return AWAY - Math.atan2(mark[1], mark[0]);
  }

  return { render, headingFor };
}
