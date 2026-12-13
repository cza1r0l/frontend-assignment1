import type { User } from '@/core/types/domain';
import { Button } from '@/shared/ui';

export function UserMenu({ user, onLogout }: { user: User; onLogout: () => void }) {
  const initials = user.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div className="usermenu">
      <span className="avatar" aria-hidden>{initials}</span>
      <span className="usermenu__name">{user.name}</span>
      <Button variant="ghost" small onClick={onLogout}>Log out</Button>
    </div>
  );
}
