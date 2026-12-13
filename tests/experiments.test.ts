import { describe, expect, it } from 'vitest';
import { setNetworkConditions } from '@/core/api/httpClient';
import { ALLOWED_TRANSITIONS } from '@/core/types/domain';
import { createExperiment, fetchExperiments, updateExperimentStatus } from '@/features/experiments';
import { filtersChanged, selectGroupedByStatus } from '@/features/experiments/experimentsSlice';
import { freshLoggedInStore } from './helpers';

describe('experiments feature – async state machine', () => {
  it('goes idle -> loading -> succeeded and normalises entities', async () => {
    const store = await freshLoggedInStore();
    expect(store.getState().experiments.status).toBe('idle');
    const p = store.dispatch(fetchExperiments());
    expect(store.getState().experiments.status).toBe('loading');
    await p;
    const s = store.getState().experiments;
    expect(s.status).toBe('succeeded');
    expect(s.ids).toHaveLength(7);
  });

  it('ignores a second fetch while one is in flight (thunk condition)', async () => {
    const store = await freshLoggedInStore();
    setNetworkConditions({ latencyMs: 20 });
    const first = store.dispatch(fetchExperiments());
    const second = await store.dispatch(fetchExperiments());
    expect(second.meta.requestStatus).toBe('rejected');
    expect((second.meta as { condition?: boolean }).condition).toBe(true);
    await first;
    expect(store.getState().experiments.status).toBe('succeeded');
  });

  it('handles failure and recovers on retry', async () => {
    const store = await freshLoggedInStore();
    setNetworkConditions({ failureRate: 1 });
    await store.dispatch(fetchExperiments());
    expect(store.getState().experiments.status).toBe('failed');
    expect(store.getState().experiments.error).toMatch(/unavailable/i);

    setNetworkConditions({ failureRate: 0 });
    await store.dispatch(fetchExperiments());
    expect(store.getState().experiments.status).toBe('succeeded');
    expect(store.getState().experiments.error).toBeNull();
  });

  it('applies a valid status transition and clears the pending flag', async () => {
    const store = await freshLoggedInStore();
    await store.dispatch(fetchExperiments());
    const p = store.dispatch(updateExperimentStatus({ id: 'e6', status: 'running' }));
    expect(store.getState().experiments.pendingIds).toContain('e6');
    await p;
    const s = store.getState().experiments;
    expect(s.pendingIds).not.toContain('e6');
    expect(s.entities['e6']?.status).toBe('running');
  });

  it('completing an experiment attaches metrics', async () => {
    const store = await freshLoggedInStore();
    await store.dispatch(fetchExperiments());
    await store.dispatch(updateExperimentStatus({ id: 'e4', status: 'completed' }));
    const e = store.getState().experiments.entities['e4']!;
    expect(e.status).toBe('completed');
    expect(e.auc).toBeGreaterThan(0.8);
  });

  it('rejects an illegal transition on the server and keeps state unchanged', async () => {
    const store = await freshLoggedInStore();
    await store.dispatch(fetchExperiments());
    const res = await store.dispatch(updateExperimentStatus({ id: 'e1', status: 'running' })); // completed -> running
    expect(res.meta.requestStatus).toBe('rejected');
    expect(res.payload).toMatch(/cannot move/i);
    expect(store.getState().experiments.entities['e1']?.status).toBe('completed');
  });

  it('creates an experiment in the planned column', async () => {
    const store = await freshLoggedInStore();
    await store.dispatch(fetchExperiments());
    await store.dispatch(createExperiment({ name: 'My run', architecture: 'DCT-CNN', dataset: 'X', trainGenerator: 'Y', notes: '' }));
    const grouped = selectGroupedByStatus(store.getState());
    expect(grouped.planned.some((e) => e.name === 'My run')).toBe(true);
  });

  it('filters by status and free-text query', async () => {
    const store = await freshLoggedInStore();
    await store.dispatch(fetchExperiments());
    store.dispatch(filtersChanged({ status: 'failed' }));
    let g = selectGroupedByStatus(store.getState());
    expect(g.failed).toHaveLength(1);
    expect(g.completed).toHaveLength(0);
    store.dispatch(filtersChanged({ status: 'all', query: 'wavelet' }));
    g = selectGroupedByStatus(store.getState());
    expect(g.running.length + g.planned.length).toBeGreaterThan(0);
    expect(g.completed).toHaveLength(0);
  });

  it('domain transition table has no way out of "completed"', () => {
    expect(ALLOWED_TRANSITIONS.completed).toEqual([]);
    expect(ALLOWED_TRANSITIONS.running).toEqual(['completed', 'failed']);
  });
});
