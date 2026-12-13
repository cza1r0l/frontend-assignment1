import { combineReducers, configureStore, type Reducer, type UnknownAction } from '@reduxjs/toolkit';
import { analyticsReducer } from '@/features/analytics';
import { authReducer, loggedOut } from '@/features/auth';
import { experimentsReducer } from '@/features/experiments';
import { notificationsReducer } from '@/features/notifications';
import { settingsReducer } from '@/features/settings';
import { listenerMiddleware } from './listenerMiddleware';
import './listeners'; // registers cross-feature listeners (side-effect import)

const appReducer = combineReducers({
  auth: authReducer,
  experiments: experimentsReducer,
  analytics: analyticsReducer,
  notifications: notificationsReducer,
  settings: settingsReducer,
});

/** On logout every slice is reset to its initial state so no data leaks between sessions. */
export type RootState = ReturnType<typeof appReducer>;

const rootReducer: Reducer<RootState, UnknownAction, Partial<RootState>> = (state, action) =>
  loggedOut.match(action) ? appReducer(undefined, action) : appReducer(state, action);

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) => getDefault().prepend(listenerMiddleware.middleware),
  });
}

export const store = makeStore();
export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
