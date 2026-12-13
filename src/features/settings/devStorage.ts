export interface DevSettings {
  latencyMs: number;
  failureRate: number;
}
export const DEFAULT_DEV: DevSettings = { latencyMs: 450, failureRate: 0 };
const KEY = 'ffd.dev';

export function loadDevSettings(): DevSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULT_DEV, ...(JSON.parse(raw) as Partial<DevSettings>) };
  } catch {
    /* ignore */
  }
  return DEFAULT_DEV;
}
export function saveDevSettings(d: DevSettings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* ignore */
  }
}
