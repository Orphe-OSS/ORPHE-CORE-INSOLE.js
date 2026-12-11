// Scrolling waveforms of the last few seconds: one chart for acceleration, one for angular velocity.
// Each has a single y axis; the three sensor axes share it, and the magnitude is a soft band behind them.

import { AXIS_NAMES } from './scene.js';
import { palette, withAlpha } from './theme.js';

export const WINDOW_S = 6;
const CAPACITY = 4096; // > WINDOW_S × the fastest stream we expect
const FONT = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", sans-serif';

/** Ring buffer of the plotted samples. */
export class Recorder {
  constructor() {
    this.t = new Float64Array(CAPACITY);
    this.v = Array.from({ length: 8 }, () => new Float32Array(CAPACITY)); // ax ay az |a| gx gy gz |g|
    this.clear();
  }

  clear() {
    this.head = 0;
    this.count = 0;
  }

  push(frame) {
    const i = this.head;
    this.t[i] = frame.t;
    this.v[0][i] = frame.acc[0];
    this.v[1][i] = frame.acc[1];
    this.v[2][i] = frame.acc[2];
    this.v[3][i] = frame.accMag;
    this.v[4][i] = frame.gyro[0];
    this.v[5][i] = frame.gyro[1];
    this.v[6][i] = frame.gyro[2];
    this.v[7][i] = frame.gyroRawMag;
    this.head = (i + 1) % CAPACITY;
    this.count = Math.min(CAPACITY, this.count + 1);
  }

  /** Calls fn(index) for every sample newer than `since`, oldest first. */
  each(since, fn) {
    for (let n = this.count; n >= 1; n--) {
      const i = (this.head - n + CAPACITY) % CAPACITY;
      if (this.t[i] >= since) fn(i);
    }
  }
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ channels: number[], ranges: number[], format: (v: number) => string, reference?: number, magnitudeLabel?: string }} options
 *   channels: indices into Recorder.v for [x, y, z, magnitude]; ranges: allowed half ranges, smallest first;
 *   reference: a value worth marking on the axis (1 G)
 */
export function createStripChart(canvas, { channels, ranges, format, reference, magnitudeLabel = '| |' }) {
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = 1;
  let range = ranges[0];
  let calmSince = 0;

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

  /** Grow at once when the signal leaves the range; shrink only after it has stayed small for a while. */
  function fitRange(peak, now) {
    const wanted = ranges.find((r) => r >= peak * 1.12) ?? ranges[ranges.length - 1];
    if (wanted > range) {
      range = wanted;
      calmSince = now;
    } else if (wanted < range) {
      if (now - calmSince > 2.5) {
        range = wanted;
        calmSince = now;
      }
    } else calmSince = now;
  }

  /**
   * @param {Recorder} recorder
   * @param {number} now          time of the newest sample [s]
   * @param {{ referenceLabel?: string, emphasis?: number }} [view]  emphasis: series index to thicken (-1: none)
   */
  function render(recorder, now, view = {}) {
    const P = palette();
    resize();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const left = 40, right = 32, top = 8, bottom = 8;
    const plotW = width - left - right;
    const plotH = height - top - bottom;
    if (plotW <= 10 || plotH <= 10) return;
    const since = now - WINDOW_S;

    let peak = 0;
    recorder.each(since, (i) => {
      for (const c of channels) {
        const a = Math.abs(recorder.v[c][i]);
        if (a > peak) peak = a;
      }
    });
    fitRange(peak, now);

    const yOf = (value) => top + plotH / 2 - (value / range) * (plotH / 2);
    const xOf = (time) => left + ((time - since) / WINDOW_S) * plotW;

    // grid and axis labels: 0, ± half, ± full
    ctx.font = FONT;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const frac of [-1, -0.5, 0, 0.5, 1]) {
      const y = Math.round(yOf(frac * range)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + plotW, y);
      ctx.strokeStyle = frac === 0 ? P.baseline : P.grid;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = P.muted;
      ctx.fillText(format(frac * range), left - 6, y);
    }
    if (reference !== undefined && reference < range && view.referenceLabel) {
      const y = Math.round(yOf(reference)) + 0.5;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + plotW, y);
      ctx.strokeStyle = withAlpha(P.acc, 0.6);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.textAlign = 'left';
      ctx.fillStyle = P.acc;
      ctx.fillText(view.referenceLabel, left + 6, y - 8);
    }

    // one polyline per series, reduced to a min/max pair per pixel column so spikes survive
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top - 2, plotW, plotH + 4);
    ctx.clip();
    const ends = [];
    // the magnitude goes first, as a soft band: it often coincides with one axis and must not hide it
    [3, 0, 1, 2].forEach((series) => {
      const c = channels[series];
      const data = recorder.v[c];
      const isMagnitude = series === 3;
      ctx.beginPath();
      let column = -1, lo = 0, hi = 0, last = 0, started = false;
      const flush = () => {
        if (column < 0) return;
        const x = left + column + 0.5;
        if (!started) {
          ctx.moveTo(x, yOf(lo));
          started = true;
        } else ctx.lineTo(x, yOf(lo));
        if (hi !== lo) ctx.lineTo(x, yOf(hi));
        ctx.lineTo(x, yOf(last));
      };
      recorder.each(since, (i) => {
        const col = Math.floor(xOf(recorder.t[i]) - left);
        const value = data[i];
        if (col !== column) {
          flush();
          column = col;
          lo = hi = value;
        } else {
          if (value < lo) lo = value;
          if (value > hi) hi = value;
        }
        last = value;
      });
      flush();
      ctx.lineJoin = 'round';
      ctx.lineWidth = isMagnitude ? 6 : view.emphasis === series ? 2.5 : 2;
      ctx.strokeStyle = isMagnitude ? P.ink : P.axis[series];
      ctx.globalAlpha = isMagnitude ? 0.3 : view.emphasis !== undefined && view.emphasis >= 0 && view.emphasis !== series ? 0.5 : 1;
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (started) ends.push({ series, y: yOf(Math.max(-range, Math.min(range, last))) });
    });
    ctx.restore();

    // direct labels at the right end, nudged apart so they never overlap
    ends.sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 12) ends[i].y = ends[i - 1].y + 12;
    const overflow = ends.length ? ends[ends.length - 1].y - (top + plotH) : 0;
    if (overflow > 0) for (const end of ends) end.y -= overflow;
    ctx.font = '600 11px -apple-system, "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (const end of ends) {
      const x = left + plotW + 5;
      ctx.fillStyle = end.series === 3 ? P.ink : P.axis[end.series];
      ctx.beginPath();
      ctx.arc(x + 3, end.y, 3, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = P.ink;
      ctx.fillText(end.series === 3 ? magnitudeLabel : AXIS_NAMES[end.series], x + 9, end.y + 0.5);
    }
  }

  return {
    render,
    get range() {
      return range;
    },
  };
}
