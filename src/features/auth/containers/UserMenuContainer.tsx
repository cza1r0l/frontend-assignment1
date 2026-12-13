import { UserMenu } from '../components/UserMenu';
import { useAuth } from '../hooks/useAuth';

export function UserMenuContainer() {
  const { user, logout } = useAuth();
  return user ? <UserMenu user={user} onLogout={logout} /> : null;
}
