import { createAsyncThunk, createSlice, nanoid, type PayloadAction, type ThunkDispatch, type UnknownAction } from '@reduxjs/toolkit';
import type { AppNotification, NotificationKind } from '@/core/types/domain';
import { toErrorMessage, type AsyncStatus } from '@/shared/lib/async';
import { notificationsApi } from './notificationsApi';

export interface NotificationsState {
  items: AppNotification[];
  status: AsyncStatus;
  error: string | null;
  /** ids currently shown as toasts */
  toastIds: string[];
}

type Root = { notifications: NotificationsState };
const createThunk = createAsyncThunk.withTypes<{ state: Root; rejectValue: string }>();

const initialState: NotificationsState = { items: [], status: 'idle', error: null, toastIds: [] };

export const fetchNotifications = createThunk(
  'notifications/fetch',
  async (_: void, { rejectWithValue }) => {
    try {
      return await notificationsApi.list();
    } catch (e) {
      return rejectWithValue(toErrorMessage(e));
    }
  },
  { condition: (_, { getState }) => getState().notifications.status !== 'loading' },
);

export const markAllRead = createThunk('notifications/markAllRead', async (_: void, { rejectWithValue }) => {
  try {
    await notificationsApi.markAllRead();
  } catch (e) {
    return rejectWithValue(toErrorMessage(e));
  }
});

const slice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    added(state, action: PayloadAction<AppNotification>) {
      state.items.unshift(action.payload);
      state.toastIds.push(action.payload.id);
    },
    toastDismissed(state, action: PayloadAction<string>) {
      state.toastIds = state.toastIds.filter((id) => id !== action.payload);
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchNotifications.pending, (s) => {
      s.status = 'loading';
      s.error = null;
    })
      .addCase(fetchNotifications.fulfilled, (s, a) => {
        s.status = 'succeeded';
        s.items = a.payload;
      })
      .addCase(fetchNotifications.rejected, (s, a) => {
        s.status = 'failed';
        s.error = a.payload ?? a.error.message ?? 'Failed to load notifications';
      })
      .addCase(markAllRead.fulfilled, (s) => {
        s.items.forEach((n) => (n.read = true));
      });
  },
});

export const { added: notificationAdded, toastDismissed } = slice.actions;
export const notificationsReducer = slice.reducer;

/**
 * Other features publish notifications through this single entry point (see app/listeners.ts).
 * The UI is updated immediately (optimistic); persistence is fire-and-forget.
 */
export const publishNotification =
  (input: { kind: NotificationKind; title: string; message: string }) =>
  (dispatch: ThunkDispatch<Root, unknown, UnknownAction>): void => {
    const n: AppNotification = { id: nanoid(8), createdAt: new Date().toISOString(), read: false, ...input };
    dispatch(notificationAdded(n));
    notificationsApi.create(n).catch(() => undefined);
  };

export const selectNotifications = (s: Root) => s.notifications;
export const selectUnreadCount = (s: Root) => s.notifications.items.filter((n) => !n.read).length;
