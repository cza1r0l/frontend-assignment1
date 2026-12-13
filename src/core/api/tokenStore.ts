const KEY = 'ffd.token';
let memory: string | null = null; // fallback when localStorage is unavailable (private mode, tests)

/** Tiny wrapper around localStorage that never throws. */
export const tokenStore = {
  get(): string | null {
    try {
      return localStorage.getItem(KEY) ?? memory;
    } catch {
      return memory;
    }
  },
  set(token: string): void {
    memory = token;
    try {
      localStorage.setItem(KEY, token);
    } catch {
      /* ignore */
    }
  },
  clear(): void {
    memory = null;
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
};
