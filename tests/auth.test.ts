import { beforeEach, describe, expect, it } from 'vitest';
import { resetDb } from '@/core/api/mockDb';
import { setNetworkConditions } from '@/core/api/httpClient';
import { tokenStore } from '@/core/api/tokenStore';
import { makeStore } from '@/app/store';
import { loggedOut, login } from '@/features/auth';
import { fetchExperiments } from '@/features/experiments';
import { freshLoggedInStore } from './helpers';

beforeEach(() => {
  tokenStore.clear();
  resetDb();
  setNetworkConditions({ latencyMs: 0, failureRate: 0 });
});

describe('auth feature', () => {
  it('logs in with the demo account', async () => {
    const store = makeStore();
    await store.dispatch(login({ email: 'amir@aitu.edu.kz', password: 'password123' }));
    const { auth } = store.getState();
    expect(auth.status).toBe('succeeded');
    expect(auth.user?.name).toBe('Amir Amrassen');
  });

  it('exposes a readable error for wrong credentials', async () => {
    const store = makeStore();
    await store.dispatch(login({ email: 'amir@aitu.edu.kz', password: 'nope' }));
    const { auth } = store.getState();
    expect(auth.status).toBe('failed');
    expect(auth.error).toMatch(/invalid/i);
    expect(auth.user).toBeNull();
  });

  it('rejects protected requests without a token (401)', async () => {
    const store = makeStore();
    await store.dispatch(fetchExperiments());
    expect(store.getState().experiments.status).toBe('failed');
    expect(store.getState().experiments.error).toMatch(/not authenticated/i);
  });

  it('resets every slice on logout', async () => {
    const store = await freshLoggedInStore();
    await store.dispatch(fetchExperiments());
    expect(store.getState().experiments.ids.length).toBeGreaterThan(0);
    store.dispatch(loggedOut());
    expect(store.getState().experiments.ids).toHaveLength(0);
    expect(store.getState().auth.user).toBeNull();
    expect(tokenStore.get()).toBeNull();
  });
});
