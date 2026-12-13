/** Public API of the `settings` feature. */
export { settingsReducer, devChanged, selectPrefs } from './settingsSlice';
export type { SettingsState } from './settingsSlice';
export { saveDevSettings, loadDevSettings } from './devStorage';
export { usePrefs } from './hooks/usePrefs';
