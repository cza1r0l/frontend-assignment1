/**
 * Cross-feature orchestration lives HERE and nowhere else.
 *
 * Features never import each other. Instead they emit plain Redux actions, and this module
 * (the composition root) reacts to them and calls other features' public APIs. This is how
 * "experiments" can cause a notification and a dashboard refresh without knowing either exists.
 */
import { tokenStore } from '@/core/api/tokenStore';
import { setNetworkConditions } from '@/core/api/httpClient';
import { fetchAnalytics } from '@/features/analytics';
import { loggedOut } from '@/features/auth';
import { createExperiment, updateExperimentStatus } from '@/features/experiments';
import { publishNotification } from '@/features/notifications';
import { devChanged, loadDevSettings, saveDevSettings } from '@/features/settings';
import { startAppListening } from './listenerMiddleware';

// apply persisted developer settings on start-up
setNetworkConditions(loadDevSettings());

startAppListening({
  actionCreator: updateExperimentStatus.fulfilled,
  effect: (action, api) => {
    const exp = action.payload;
    const state = api.getState();
    const { prefs } = state.settings;

    if (exp.status === 'completed' && prefs.notifyOnCompleted) {
      api.dispatch(publishNotification({ kind: 'success', title: 'Experiment completed', message: `"${exp.name}" finished with AUC ${exp.auc?.toFixed(3)}.` }));
    } else if (exp.status === 'failed' && prefs.notifyOnFailed) {
      api.dispatch(publishNotification({ kind: 'error', title: 'Experiment failed', message: `"${exp.name}" was marked as failed.` }));
    } else if (exp.status === 'running') {
      api.dispatch(publishNotification({ kind: 'info', title: 'Experiment started', message: `"${exp.name}" is now running.` }));
    }

    // keep the dashboard consistent with the experiments board
    if (prefs.autoRefreshAnalytics && state.analytics.status !== 'idle') api.dispatch(fetchAnalytics());
  },
});

startAppListening({
  actionCreator: updateExperimentStatus.rejected,
  effect: (action, api) => {
    api.dispatch(publishNotification({ kind: 'error', title: 'Status update failed', message: action.payload ?? 'Unknown error' }));
  },
});

startAppListening({
  actionCreator: createExperiment.fulfilled,
  effect: (action, api) => {
    api.dispatch(publishNotification({ kind: 'info', title: 'Experiment created', message: `"${action.payload.name}" was added to the plan.` }));
    if (api.getState().analytics.status !== 'idle') api.dispatch(fetchAnalytics());
  },
});

startAppListening({
  actionCreator: devChanged,
  effect: (_action, api) => {
    const { dev } = api.getState().settings;
    setNetworkConditions(dev);
    saveDevSettings(dev);
  },
});

startAppListening({
  actionCreator: loggedOut,
  effect: () => tokenStore.clear(),
});
