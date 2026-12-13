import { createAction, createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { tokenStore } from '@/core/api/tokenStore';
import type { ProfileUpdate, User } from '@/core/types/domain';
import { toErrorMessage, type AsyncStatus } from '@/shared/lib/async';
import { authApi } from './authApi';

export interface AuthState {
  user: User | null;
  /** State of the login request */
  status: AsyncStatus;
  error: string | null;
  /** State of "restore session from stored token" on application start */
  sessionStatus: AsyncStatus;
  profileStatus: AsyncStatus;
  profileError: string | null;
}

const initialState: AuthState = {
  user: null,
  status: 'idle',
  error: null,
  sessionStatus: 'idle',
  profileStatus: 'idle',
  profileError: null,
};

const createThunk = createAsyncThunk.withTypes<{ rejectValue: string }>();

export const login = createThunk('auth/login', async (credentials: { email: string; password: string }, { rejectWithValue }) => {
  try {
    const res = await authApi.login(credentials);
    tokenStore.set(res.token);
    return res.user;
  } catch (e) {
    return rejectWithValue(toErrorMessage(e));
  }
});

export const restoreSession = createThunk('auth/restoreSession', async (_: void, { rejectWithValue }) => {
  if (!tokenStore.get()) return null;
  try {
    return await authApi.me();
  } catch (e) {
    tokenStore.clear();
    return rejectWithValue(toErrorMessage(e));
  }
});

export const updateProfile = createThunk('auth/updateProfile', async (patch: ProfileUpdate, { rejectWithValue }) => {
  try {
    return await authApi.updateProfile(patch);
  } catch (e) {
    return rejectWithValue(toErrorMessage(e));
  }
});

/** Plain action – other slices / the root reducer react to it (see app/store.ts). */
export const loggedOut = createAction('auth/loggedOut');

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(login.pending, (s) => {
      s.status = 'loading';
      s.error = null;
    })
      .addCase(login.fulfilled, (s, a) => {
        s.status = 'succeeded';
        s.user = a.payload;
        s.sessionStatus = 'succeeded';
      })
      .addCase(login.rejected, (s, a) => {
        s.status = 'failed';
        s.error = a.payload ?? 'Login failed';
      })
      .addCase(restoreSession.pending, (s) => {
        s.sessionStatus = 'loading';
      })
      .addCase(restoreSession.fulfilled, (s, a) => {
        s.user = a.payload;
        s.sessionStatus = 'succeeded';
      })
      .addCase(restoreSession.rejected, (s) => {
        s.user = null;
        s.sessionStatus = 'failed';
      })
      .addCase(updateProfile.pending, (s) => {
        s.profileStatus = 'loading';
        s.profileError = null;
      })
      .addCase(updateProfile.fulfilled, (s, a) => {
        s.profileStatus = 'succeeded';
        s.user = a.payload;
      })
      .addCase(updateProfile.rejected, (s, a) => {
        s.profileStatus = 'failed';
        s.profileError = a.payload ?? 'Could not save profile';
      })
      .addCase(loggedOut, () => ({ ...initialState, sessionStatus: 'succeeded' as AsyncStatus }));
  },
});

export const authReducer = authSlice.reducer;

type Root = { auth: AuthState };
export const selectAuth = (s: Root) => s.auth;
export const selectUser = (s: Root) => s.auth.user;
