import type { DiagnosticProvider } from './types.ts';
// Providers are still a boundary: do not accept arbitrary keys or identifier-like strings.
const TOOLKITS = ['core', 'insole', 'core-companion', 'companion'];
const CONNECTIONS = ['connected', 'disconnected', 'connecting', 'none', 'attempt', 'ok', 'cancel', 'fail', 'unsupported'];
const LABELS: Record<string, readonly string[]> = {
  toolkit: TOOLKITS,
  toolkitKind: TOOLKITS,
  profile: ['core', 'insole', 'auto', 'realtime', 'fifo', 'calibration', 'insole-realtime', 'insole-fifo',
    // InsoleToolkit session profile ids (src/session/insole-toolkit-session.ts).
    'realtime-orientation', 'realtime-pressure', 'realtime-full', 'realtime-full-step', 'step-analysis', 'fifo-recording', 'custom'],
  mode: ['analysis', 'raw', 'sensor-values', 'step-analysis', 'realtime', 'fifo', 'both', 'SENSOR_VALUES', 'STEP_ANALYSIS', 'STEP_ANALYSIS_AND_SENSOR_VALUES', 'realtime-1', 'realtime-2', 'realtime-3', 'realtime-4', 'fifo-1', 'fifo-2', 'fifo-3', 'fifo-4'],
  connection: CONNECTIONS,
  connectionState: CONNECTIONS,
};
// Fixed order, so the same state always reads the same in a report.
const ORDER = ['toolkit', 'toolkitKind', 'slot', 'connected', 'connection', 'connectionState', 'profile', 'mode', 'sdkVersion', 'firmware', 'firmwareVersion'];
const VERSION_ONLY = /^v?\d{1,3}\.\d{1,3}(?:\.\d{1,3})?(?:[-+](?:alpha|beta|rc)[.-]?\d{0,3})?$/i;
// Keep only the version/date suffix defined by protocol/fw-info.ts, not its free-form build ID.
const FIRMWARE_SUFFIX = /-(\d{1,3}-\d{1,5}-20\d{6}-\d{1,3})$/;

function part(key: string, value: unknown, values: Record<string, unknown>): string | undefined {
  if (LABELS[key]?.includes(String(value))) return key + ': ' + value;
  if (key === 'slot' && typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 7) return 'slot: ' + value;
  if (key === 'connected' && typeof value === 'boolean') return 'connected: ' + value;
  if (['sdkVersion', 'firmware', 'firmwareVersion'].includes(key) && typeof value === 'string') {
    if ((key === 'sdkVersion' || values.connected === true) && VERSION_ONLY.test(value)) return key + ': ' + value;
    if (key !== 'sdkVersion' && values.connected === true) {
      const version = FIRMWARE_SUFFIX.exec(value);
      if (version) return key + ': ' + version[1];
    }
  }
  return undefined;
}

/** One line per provider, so two sensor slots stay distinguishable in a report. */
export function diagnosticLines(providers: DiagnosticProvider[]): string[] {
  const lines: string[] = [];
  for (const provider of providers.slice(0, 16)) {
    try {
      const values = provider() as Record<string, unknown>;
      // A JavaScript caller can accidentally supply an async provider despite the type contract.
      if (values && typeof (values as { then?: unknown }).then === 'function') {
        Promise.resolve(values).catch(() => {}); continue;
      }
      const parts = ORDER.map(key => Object.prototype.hasOwnProperty.call(values, key) ? part(key, values[key], values) : undefined)
        .filter((text): text is string => !!text);
      if (parts.length) lines.push(parts.join(' · '));
    } catch { /* A failed device getter must not prevent the report from opening. */ }
  }
  return [...new Set(lines)];
}
