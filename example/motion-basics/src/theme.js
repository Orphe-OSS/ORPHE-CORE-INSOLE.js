// Dark and white-background themes. Every colour lives in motion-basics.css as a custom property on :root;
// the canvas code (3D view, waveforms, the distance plot) cannot use CSS, so it reads the same properties
// from here. Switching the theme re-reads them, and the next animation frame draws in the new colours.

export const THEMES = Object.freeze(['dark', 'light']);

const NAMES = {
  ink: '--ink', muted: '--muted', acc: '--acc', lin: '--lin', onAccent: '--on-accent',
  grid: '--plot-grid', baseline: '--plot-baseline',
  groundNear: '--ground-near', groundFar: '--ground-far', groundGrid: '--ground-grid',
  guide: '--guide', guideText: '--guide-text', ghost: '--ghost',
};

let colours = null;

function read() {
  const style = getComputedStyle(document.documentElement);
  const get = (name) => style.getPropertyValue(name).trim();
  const out = { axis: [get('--axis-x'), get('--axis-y'), get('--axis-z')], shadow: Number(get('--shadow-strength')) || 0.5 };
  for (const [key, name] of Object.entries(NAMES)) out[key] = get(name);
  return out;
}

/** The colours of the current theme: { axis: [x, y, z], acc, lin, ink, muted, onAccent, grid, … }. */
export function palette() {
  colours ??= read();
  return colours;
}

/** @param {string} name one of THEMES (anything else means dark) */
export function applyTheme(name) {
  const theme = THEMES.includes(name) ? name : 'dark';
  document.documentElement.dataset.theme = theme;
  colours = read();
  return theme;
}

/** '#rrggbb' → 'rgba(r, g, b, alpha)' */
export function withAlpha(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
