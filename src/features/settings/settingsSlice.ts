import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { UserPrefs } from '@/core/types/domain';
import { toErrorMessage, type AsyncStatus } from '@/shared/lib/async';
import { loadDevSettings, type DevSettings } from './devStorage';
import { settingsApi } from './settingsApi';

export interface SettingsState {
  prefs: UserPrefs;
  status: AsyncStatus;
  error: string | null;
  saveStatus: AsyncStatus;
  saveError: string | null;
  /** developer tools: simulated latency / failures of the mock network (kept in localStorage) */
  dev: DevSettings;
}

type Root = { settings: SettingsState };
const createThunk = createAsyncThunk.withTypes<{ state: Root; rejectValue: string }>();

const initialState: SettingsState = {
  prefs: { notifyOnCompleted: true, notifyOnFailed: true, autoRefreshAnalytics: true },
  status: 'idle',
  error: null,
  saveStatus: 'idle',
  saveError: null,
  dev: loadDevSettings(),
};

export const fetchPrefs = createThunk(
  'settings/fetch',
  async (_: void, { rejectWithValue }) => {
    try {
      return await settingsApi.get();
    } catch (e) {
      return rejectWithValue(toErrorMessage(e));
    }
  },
  { condition: (_, { getState }) => getState().settings.status !== 'loading' },
);

export const savePrefs = createThunk('settings/save', async (prefs: UserPrefs, { rejectWithValue }) => {
  try {
    return await settingsApi.save(prefs);
  } catch (e) {
    return rejectWithValue(toErrorMessage(e));
  }
});

const slice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    devChanged(state, action: PayloadAction<Partial<DevSettings>>) {
      state.dev = { ...state.dev, ...action.payload };
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchPrefs.pending, (s) => {
      s.status = 'loading';
      s.error = null;
    })
      .addCase(fetchPrefs.fulfilled, (s, a) => {
        s.status = 'succeeded';
        s.prefs = a.payload;
      })
      .addCase(fetchPrefs.rejected, (s, a) => {
        s.status = 'failed';
        s.error = a.payload ?? a.error.message ?? 'Failed to load settings';
      })
      .addCase(savePrefs.pending, (s) => {
        s.saveStatus = 'loading';
        s.saveError = null;
      })
      .addCase(savePrefs.fulfilled, (s, a) => {
        s.saveStatus = 'succeeded';
        s.prefs = a.payload;
      })
      .addCase(savePrefs.rejected, (s, a) => {
        s.saveStatus = 'failed';
        s.saveError = a.payload ?? 'Could not save settings';
      });
  },
});

export const { devChanged } = slice.actions;
export const settingsReducer = slice.reducer;
export const selectSettings = (s: Root) => s.settings;
export const selectPrefs = (s: Root) => s.settings.prefs;
