import { useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { loggedOut, login, restoreSession, selectAuth } from '../authSlice';

/** Facade hook: containers talk to this, never to the slice directly. */
export function useAuth() {
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectAuth);

  useEffect(() => {
    if (auth.sessionStatus === 'idle') dispatch(restoreSession());
  }, [auth.sessionStatus, dispatch]);

  return {
    user: auth.user,
    isAuthenticated: auth.user !== null,
    ready: auth.sessionStatus === 'succeeded' || auth.sessionStatus === 'failed',
    loginStatus: auth.status,
    loginError: auth.error,
    login: useCallback((email: string, password: string) => dispatch(login({ email, password })), [dispatch]),
    logout: useCallback(() => dispatch(loggedOut()), [dispatch]),
  };
}
