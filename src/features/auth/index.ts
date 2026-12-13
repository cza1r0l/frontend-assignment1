/** Public API of the `auth` feature. Other code may import ONLY from here (and from ./pages). */
export { authReducer, loggedOut, login, restoreSession } from './authSlice';
export type { AuthState } from './authSlice';
export { RequireAuth } from './components/RequireAuth';
export { UserMenuContainer } from './containers/UserMenuContainer';
export { useAuth } from './hooks/useAuth';
