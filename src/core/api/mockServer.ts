import { nanoid } from '@reduxjs/toolkit';
import { ApiError } from './ApiError';
import { buildSpectrum, GENERALIZATION, getDb, resetDb, saveDb, type StoredUser } from './mockDb';
import {
  ALLOWED_TRANSITIONS,
  type AnalyticsBundle,
  type AppNotification,
  type Experiment,
  type ExperimentStatus,
  type NewExperimentInput,
  type ProfileUpdate,
  type User,
  type UserPrefs,
} from '@/core/types/domain';

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT';

interface Ctx {
  params: Record<string, string>;
  body: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  user: StoredUser | null;
}
interface Route {
  method: HttpMethod;
  pattern: RegExp;
  keys: string[];
  public?: boolean;
  handler: (ctx: Ctx) => unknown;
}

const routes: Route[] = [];
function route(method: HttpMethod, path: string, handler: Route['handler'], isPublic = false): void {
  const keys: string[] = [];
  const pattern = new RegExp('^' + path.replace(/:([a-zA-Z]+)/g, (_, k: string) => (keys.push(k), '([^/]+)')) + '$');
  routes.push({ method, pattern, keys, handler, public: isPublic });
}

const publicUser = ({ password: _pw, ...rest }: StoredUser): User => rest;
const requireUser = (ctx: Ctx): StoredUser => {
  if (!ctx.user) throw new ApiError(401, 'Not authenticated');
  return ctx.user;
};

// ---------- auth ----------
route('POST', '/auth/login', ({ body }) => {
  const u = getDb().users.find((x) => x.email === body?.email && x.password === body?.password);
  if (!u) throw new ApiError(401, 'Invalid e-mail or password');
  return { user: publicUser(u), token: `mock-token-${u.id}` };
}, true);
route('GET', '/auth/me', (ctx) => publicUser(requireUser(ctx)));
route('PATCH', '/users/me', (ctx) => {
  const u = requireUser(ctx);
  const patch = ctx.body as ProfileUpdate;
  if (!patch.name?.trim()) throw new ApiError(422, 'Name must not be empty');
  Object.assign(u, { name: patch.name.trim(), affiliation: patch.affiliation, role: patch.role });
  saveDb();
  return publicUser(u);
});

// ---------- experiments ----------
route('GET', '/experiments', () => getDb().experiments);
route('POST', '/experiments', ({ body }) => {
  const input = body as NewExperimentInput;
  if (!input.name?.trim()) throw new ApiError(422, 'Experiment name is required');
  const exp: Experiment = {
    id: nanoid(8),
    name: input.name.trim(),
    architecture: input.architecture,
    dataset: input.dataset.trim() || 'n/a',
    trainGenerator: input.trainGenerator.trim() || 'n/a',
    status: 'planned',
    auc: null,
    accuracy: null,
    createdAt: new Date().toISOString(),
    notes: input.notes.trim(),
  };
  getDb().experiments.unshift(exp);
  saveDb();
  return exp;
});
route('PATCH', '/experiments/:id/status', ({ params, body }) => {
  const exp = getDb().experiments.find((e) => e.id === params.id);
  if (!exp) throw new ApiError(404, 'Experiment not found');
  const next = body?.status as ExperimentStatus;
  if (!ALLOWED_TRANSITIONS[exp.status].includes(next)) {
    throw new ApiError(409, `Cannot move experiment from "${exp.status}" to "${next}"`);
  }
  exp.status = next;
  if (next === 'completed') {
    // "Training finished": the server fabricates plausible metrics.
    exp.auc = Number((0.86 + Math.random() * 0.1).toFixed(3));
    exp.accuracy = Number((exp.auc - 0.03 - Math.random() * 0.02).toFixed(3));
  } else {
    exp.auc = null;
    exp.accuracy = null;
  }
  saveDb();
  return exp;
});

// ---------- analytics ----------
const analyticsSummary = (): AnalyticsBundle['summary'] => {
  const exps = getDb().experiments;
  const aucs = exps.map((e) => e.auc).filter((a): a is number => a !== null);
  const gain = GENERALIZATION.reduce((s, r) => s + (r.frequency - r.baseline), 0) / GENERALIZATION.length;
  return {
    totalExperiments: exps.length,
    running: exps.filter((e) => e.status === 'running').length,
    completed: exps.filter((e) => e.status === 'completed').length,
    failed: exps.filter((e) => e.status === 'failed').length,
    bestAuc: aucs.length ? Math.max(...aucs) : null,
    meanFrequencyGain: Number(gain.toFixed(1)),
  };
};
route('GET', '/analytics/summary', analyticsSummary);
route('GET', '/analytics/generalization', () => GENERALIZATION);
route('GET', '/analytics/spectrum', () => buildSpectrum());
route('GET', '/analytics/auc-trend', () =>
  getDb()
    .experiments.filter((e) => e.status === 'completed' && e.auc !== null)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((e) => ({ name: e.name.length > 18 ? e.name.slice(0, 17) + "…" : e.name, auc: e.auc as number })),
);

// ---------- notifications ----------
route('GET', '/notifications', () => [...getDb().notifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
route('POST', '/notifications', ({ body }) => {
  const n = body as AppNotification;
  getDb().notifications.push(n);
  saveDb();
  return n;
});
route('PATCH', '/notifications/read-all', () => {
  getDb().notifications.forEach((n) => (n.read = true));
  saveDb();
  return { ok: true };
});

// ---------- settings ----------
route('GET', '/settings', () => getDb().prefs);
route('PUT', '/settings', ({ body }) => {
  getDb().prefs = { ...(body as UserPrefs) };
  saveDb();
  return getDb().prefs;
});

// ---------- dev ----------
route('POST', '/dev/reset', () => {
  resetDb();
  return { ok: true };
}, true);

export function handleRequest(method: HttpMethod, url: string, body: unknown, token: string | null): unknown {
  const path = url.split('?')[0];
  const userId = token?.startsWith('mock-token-') ? token.slice('mock-token-'.length) : null;
  const user = getDb().users.find((u) => u.id === userId) ?? null;
  for (const r of routes) {
    if (r.method !== method) continue;
    const m = r.pattern.exec(path);
    if (!m) continue;
    if (!r.public && !user) throw new ApiError(401, 'Not authenticated');
    const params: Record<string, string> = {};
    r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
    return structuredClone(r.handler({ params, body, user }));
  }
  throw new ApiError(404, `No route for ${method} ${path}`);
}
