import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { AnalyticsBundle } from '@/core/types/domain';
import { toErrorMessage, type AsyncStatus } from '@/shared/lib/async';
import { analyticsApi } from './analyticsApi';

export interface AnalyticsState {
  data: AnalyticsBundle | null;
  status: AsyncStatus;
  error: string | null;
  /** ISO timestamp of the last successful load – lets the UI show that a refresh happened */
  updatedAt: string | null;
}

type Root = { analytics: AnalyticsState };
const createThunk = createAsyncThunk.withTypes<{ state: Root; rejectValue: string }>();

const initialState: AnalyticsState = { data: null, status: 'idle', error: null, updatedAt: null };

export const fetchAnalytics = createThunk(
  'analytics/fetch',
  async (_: void, { rejectWithValue }) => {
    try {
      return await analyticsApi.loadAll();
    } catch (e) {
      return rejectWithValue(toErrorMessage(e));
    }
  },
  { condition: (_, { getState }) => getState().analytics.status !== 'loading' },
);

const slice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchAnalytics.pending, (s) => {
      s.status = 'loading';
      s.error = null;
    })
      .addCase(fetchAnalytics.fulfilled, (s, a) => {
        s.status = 'succeeded';
        s.data = a.payload;
        s.updatedAt = new Date().toISOString();
      })
      .addCase(fetchAnalytics.rejected, (s, a) => {
        s.status = 'failed';
        s.error = a.payload ?? a.error.message ?? 'Failed to load analytics';
      });
  },
});

export const analyticsReducer = slice.reducer;
export const selectAnalytics = (s: Root) => s.analytics;
