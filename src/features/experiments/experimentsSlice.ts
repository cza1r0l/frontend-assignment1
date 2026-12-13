import { createAsyncThunk, createEntityAdapter, createSelector, createSlice, type EntityState, type PayloadAction } from '@reduxjs/toolkit';
import type { Experiment, ExperimentStatus, NewExperimentInput } from '@/core/types/domain';
import { EXPERIMENT_STATUSES } from '@/core/types/domain';
import { toErrorMessage, type AsyncStatus } from '@/shared/lib/async';
import { experimentsApi } from './experimentsApi';

export interface ExperimentFilters {
  query: string;
  status: ExperimentStatus | 'all';
}

export interface ExperimentsState extends EntityState<Experiment, string> {
  status: AsyncStatus;
  error: string | null;
  /** ids with an in-flight status update (disables their buttons) */
  pendingIds: string[];
  createStatus: AsyncStatus;
  createError: string | null;
  filters: ExperimentFilters;
}

type Root = { experiments: ExperimentsState };
const createThunk = createAsyncThunk.withTypes<{ state: Root; rejectValue: string }>();

const adapter = createEntityAdapter<Experiment>({
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt),
});

const initialState: ExperimentsState = adapter.getInitialState({
  status: 'idle' as AsyncStatus,
  error: null,
  pendingIds: [],
  createStatus: 'idle' as AsyncStatus,
  createError: null,
  filters: { query: '', status: 'all' },
});

export const fetchExperiments = createThunk(
  'experiments/fetch',
  async (_: void, { rejectWithValue }) => {
    try {
      return await experimentsApi.list();
    } catch (e) {
      return rejectWithValue(toErrorMessage(e));
    }
  },
  // never start a second identical request while one is in flight
  { condition: (_, { getState }) => getState().experiments.status !== 'loading' },
);

export const createExperiment = createThunk('experiments/create', async (input: NewExperimentInput, { rejectWithValue }) => {
  try {
    return await experimentsApi.create(input);
  } catch (e) {
    return rejectWithValue(toErrorMessage(e));
  }
});

export const updateExperimentStatus = createThunk(
  'experiments/updateStatus',
  async (arg: { id: string; status: ExperimentStatus }, { rejectWithValue }) => {
    try {
      return await experimentsApi.updateStatus(arg.id, arg.status);
    } catch (e) {
      return rejectWithValue(toErrorMessage(e));
    }
  },
  { condition: ({ id }, { getState }) => !getState().experiments.pendingIds.includes(id) },
);

const slice = createSlice({
  name: 'experiments',
  initialState,
  reducers: {
    filtersChanged(state, action: PayloadAction<Partial<ExperimentFilters>>) {
      state.filters = { ...state.filters, ...action.payload };
    },
    createStatusReset(state) {
      state.createStatus = 'idle';
      state.createError = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchExperiments.pending, (s) => {
      s.status = 'loading';
      s.error = null;
    })
      .addCase(fetchExperiments.fulfilled, (s, a) => {
        s.status = 'succeeded';
        adapter.setAll(s, a.payload);
      })
      .addCase(fetchExperiments.rejected, (s, a) => {
        s.status = 'failed';
        s.error = a.payload ?? a.error.message ?? 'Failed to load experiments';
      })
      .addCase(createExperiment.pending, (s) => {
        s.createStatus = 'loading';
        s.createError = null;
      })
      .addCase(createExperiment.fulfilled, (s, a) => {
        s.createStatus = 'succeeded';
        adapter.addOne(s, a.payload);
      })
      .addCase(createExperiment.rejected, (s, a) => {
        s.createStatus = 'failed';
        s.createError = a.payload ?? 'Could not create experiment';
      })
      .addCase(updateExperimentStatus.pending, (s, a) => {
        s.pendingIds.push(a.meta.arg.id);
      })
      .addCase(updateExperimentStatus.fulfilled, (s, a) => {
        s.pendingIds = s.pendingIds.filter((id) => id !== a.meta.arg.id);
        adapter.upsertOne(s, a.payload);
      })
      .addCase(updateExperimentStatus.rejected, (s, a) => {
        s.pendingIds = s.pendingIds.filter((id) => id !== a.meta.arg.id);
      });
  },
});

export const { filtersChanged, createStatusReset } = slice.actions;
export const experimentsReducer = slice.reducer;

// ---------- selectors ----------
const adapterSelectors = adapter.getSelectors((s: Root) => s.experiments);
export const selectAllExperiments = adapterSelectors.selectAll;
export const selectExperimentsMeta = (s: Root) => s.experiments;

export const selectFilteredExperiments = createSelector(
  [selectAllExperiments, (s: Root) => s.experiments.filters],
  (all, { query, status }) => {
    const q = query.trim().toLowerCase();
    return all.filter(
      (e) =>
        (status === 'all' || e.status === status) &&
        (!q || [e.name, e.architecture, e.dataset, e.trainGenerator].some((f) => f.toLowerCase().includes(q))),
    );
  },
);

export const selectGroupedByStatus = createSelector([selectFilteredExperiments], (list) => {
  const groups = Object.fromEntries(EXPERIMENT_STATUSES.map((s) => [s, [] as Experiment[]])) as Record<ExperimentStatus, Experiment[]>;
  list.forEach((e) => groups[e.status].push(e));
  return groups;
});
