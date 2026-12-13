import { Navigate, useLocation } from 'react-router-dom';
import { LoginForm } from '../components/LoginForm';
import { useAuth } from '../hooks/useAuth';

export function LoginContainer() {
  const { isAuthenticated, loginStatus, loginError, login } = useAuth();
  const location = useLocation();
  if (isAuthenticated) return <Navigate to={(location.state as { from?: string } | null)?.from ?? '/'} replace />;
  return <LoginForm loading={loginStatus === 'loading'} error={loginError} onSubmit={login} />;
}
