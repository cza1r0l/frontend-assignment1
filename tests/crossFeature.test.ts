import { describe, expect, it } from 'vitest';
import { fetchAnalytics } from '@/features/analytics';
import { fetchExperiments, updateExperimentStatus } from '@/features/experiments';
import { savePrefs } from '@/features/settings/settingsSlice';
import { freshLoggedInStore } from './helpers';

const settle = () => new Promise((r) => setTimeout(r, 15));

describe('cross-feature communication via listener middleware', () => {
  it('completing an experiment notifies the user and refreshes the dashboard', async () => {
    const store = await freshLoggedInStore();
    await store.dispatch(fetchExperiments());
    await store.dispatch(fetchAnalytics());
    const before = store.getState().analytics.data!.summary;
    expect(before.completed).toBe(3);

    await store.dispatch(updateExperimentStatus({ id: 'e4', status: 'completed' }));
    await settle();

    const s = store.getState();
    expect(s.notifications.items[0]).toMatchObject({ kind: 'success', title: 'Experiment completed' });
    expect(s.notifications.toastIds).toContain(s.notifications.items[0].id);
    expect(s.analytics.data!.summary.completed).toBe(4); // dashboard refreshed automatically
    expect(s.analytics.data!.aucTrend).toHaveLength(4);
  });

  it('respects user preferences (notifications off, auto-refresh off)', async () => {
    const store = await freshLoggedInStore();
    await store.dispatch(savePrefs({ notifyOnCompleted: false, notifyOnFailed: false, autoRefreshAnalytics: false }));
    await store.dispatch(fetchExperiments());
    await store.dispatch(fetchAnalytics());

    await store.dispatch(updateExperimentStatus({ id: 'e4', status: 'completed' }));
    await settle();

    const s = store.getState();
    expect(s.notifications.items).toHaveLength(0);
    expect(s.analytics.data!.summary.completed).toBe(3); // stale on purpose
  });

  it('publishes an error notification when an update is rejected', async () => {
    const store = await freshLoggedInStore();
    await store.dispatch(fetchExperiments());
    await store.dispatch(updateExperimentStatus({ id: 'e1', status: 'running' }));
    await settle();
    expect(store.getState().notifications.items[0]).toMatchObject({ kind: 'error', title: 'Status update failed' });
  });
});
