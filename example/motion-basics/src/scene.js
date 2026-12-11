// The 3D view: a drawing of the CORE that follows the real one, with its sensor axes, the measured
// acceleration as an arrow and the measured rotation as arcs on three rings.
//
// Drawn on a 2D canvas with a parallel (orthographic) projection, so no WebGL or library is needed:
// each face of the case is a parallelogram, and the logo is painted through an affine transform.
//
// Frames: "world" has +Z up; the view looks from the front and above (+Y is away from the viewer).

import { DEG, clamp, dot, len, qrot, scale, toBody, toSensor, unit } from './vec.js';
import { palette, withAlpha } from './theme.js';

export const AXIS_NAMES = Object.freeze(['X', 'Y', 'Z']);

const HALF = [14.5, 22.5, 7]; // half size of the case [mm]: width, length, thickness
const CAM_AZ = -24 * DEG;
const CAM_EL = 32 * DEG;
const GROUND_Z = -26; // desk surface, relative to the middle of the view [mm]
const VIEW_RADIUS = 76; // world radius that must fit in the canvas [mm]
const RING_RADIUS = 39;
const OFFSET_SCALE = 170; // demo motion: metres → mm on screen (shrunk so a 30 cm slide fits)
const LIGHT = unit([-0.45, -0.55, 0.7]);
const FACES = [
  // normal axis, sign, u axis, v axis  (u × v = outward normal)
  [0, 1, 1, 2], [0, -1, 2, 1], [1, 1, 2, 0], [1, -1, 0, 2], [2, 1, 0, 1], [2, -1, 1, 0],
];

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

  function drawGround(corners, lift) {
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
    const shadow = hull(corners.map((p) => project([p[0], p[1], GROUND_Z])));
    ctx.beginPath();
    shadow.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.filter = `blur(${Math.round(4 + lift * 0.08)}px)`;
    ctx.fillStyle = `rgba(0, 0, 0, ${palette().shadow * (1 - clamp(lift / 200) * 0.6)})`;
    ctx.fill();
    ctx.filter = 'none';
    ctx.restore();
  }

  function shade(base, brightness) {
    const b = clamp(brightness, 0, 1.6);
    return `rgb(${Math.round(base[0] * b)}, ${Math.round(base[1] * b)}, ${Math.round(base[2] * b)})`;
  }

  /** Paints one face of the case through an affine transform: face coordinates are millimetres, +y towards v. */
  function drawFace(centre, basis, face, dim) {
    const [k, sign, ui, vi] = face;
    const normal = scale(basis[k], sign);
    const nd = projectDir(normal);
    if (nd[2] <= 0.0001) return;
    const u = projectDir(basis[ui]);
    const v = projectDir(basis[vi]);
    const origin = project([centre[0] + normal[0] * HALF[k], centre[1] + normal[1] * HALF[k], centre[2] + normal[2] * HALF[k]]);
    const hu = HALF[ui], hv = HALF[vi];
    const light = 0.62 + 0.55 * Math.max(0, dot(normal, LIGHT));
    const isTop = k === 2 && sign > 0;
    ctx.save();
    ctx.transform(u[0], u[1], v[0], v[1], origin[0], origin[1]);
    ctx.beginPath();
    ctx.roundRect(-hu, -hv, 2 * hu, 2 * hv, k === 2 ? 4.5 : 1.2);
    ctx.fillStyle = shade(isTop ? [52, 57, 68] : [40, 44, 53], light * (dim ? 0.8 : 1));
    ctx.fill();
    if (isTop) {
      // translucent side windows
      ctx.fillStyle = 'rgba(255,255,255,0.055)';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 13.4, 7);
        ctx.lineTo(s * 9.2, 2.5);
        ctx.lineTo(s * 7.4, -19.5);
        ctx.lineTo(s * 13.4, -19.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.scale(1, -1); // text and marks are authored with +y down
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = 0.95;
      // logo mark: two facing brackets
      ctx.beginPath();
      ctx.moveTo(-0.9, -15.2);
      ctx.lineTo(-2.6, -15.2);
      ctx.arcTo(-4.6, -15.2, -4.6, -13.2, 2);
      ctx.arcTo(-4.6, -11.2, -2.6, -11.2, 2);
      ctx.lineTo(-0.9, -11.2);
      ctx.moveTo(0.9, -15.2);
      ctx.lineTo(2.6, -15.2);
      ctx.arcTo(4.6, -15.2, 4.6, -13.2, 2);
      ctx.arcTo(4.6, -11.2, 2.6, -11.2, 2);
      ctx.lineTo(0.9, -11.2);
      ctx.stroke();
      ctx.font = '600 3.6px -apple-system, "Helvetica Neue", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('O R P H E', 0, -7.4);
      // ▽ mark near the far end
      ctx.beginPath();
      ctx.moveTo(-1.7, 16);
      ctx.lineTo(1.7, 16);
      ctx.lineTo(0, 18.8);
      ctx.closePath();
      ctx.fill();
    }
    // outline with an even width: build the path in face space, stroke in screen space
    ctx.restore();
    ctx.save();
    ctx.transform(u[0], u[1], v[0], v[1], origin[0], origin[1]);
    ctx.beginPath();
    ctx.roundRect(-hu, -hv, 2 * hu, 2 * hv, k === 2 ? 4.5 : 1.2);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();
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

    const cosH = Math.cos(s.heading), sinH = Math.sin(s.heading);
    const turn = (v) => [v[0] * cosH - v[1] * sinH, v[0] * sinH + v[1] * cosH, v[2]];
    // before any data arrives the case lies flat, logo up, logo end away from the viewer
    const toView = s.q ? (sensorVec) => turn(qrot(s.q, sensorVec)) : (sensorVec) => toBody(s.axes, sensorVec);
    const basis = [0, 1, 2].map((k) => toView(toSensor(s.axes, [k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0])));
    const sensor = [0, 1, 2].map((i) => toView([i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0]));
    // the lowest corner rests on the desk; `hover` lifts the case while it is being handled
    const reach = HALF[0] * Math.abs(basis[0][2]) + HALF[1] * Math.abs(basis[1][2]) + HALF[2] * Math.abs(basis[2][2]);
    const centre = s.offset ? scale(s.offset, OFFSET_SCALE) : [0, 0, 0];
    centre[2] += GROUND_Z + reach + (s.hover ?? 0);
    const corners = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
      corners.push([0, 1, 2].map((i) => centre[i] + a * HALF[0] * basis[0][i] + b * HALF[1] * basis[1][i] + c * HALF[2] * basis[2][i]));
    }
    drawGround(corners, centre[2] - reach - GROUND_Z);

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
    for (const face of FACES) drawFace(centre, basis, face, !s.q);
    for (const draw of front) draw();
    ctx.lineCap = 'butt';
    for (const draw of labels) draw();
    ctx.globalAlpha = 1;
  }

  /** Heading that makes the logo end of the case point away from the viewer, for the attitude q. */
  function headingFor(q, axes) {
    const top = qrot(q, toSensor(axes, [0, 1, 0]));
    if (Math.hypot(top[0], top[1]) < 0.35) return null; // standing on end: the heading is not defined
    return Math.PI / 2 - Math.atan2(top[1], top[0]);
  }

  return { render, headingFor };
}
