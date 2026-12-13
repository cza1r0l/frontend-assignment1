import type { AppNotification } from '@/core/types/domain';
import { Button } from '@/shared/ui';
import { timeAgo } from '@/shared/lib/format';

interface Props {
  items: AppNotification[];
  unread: number;
  open: boolean;
  onToggle: () => void;
  onMarkAllRead: () => void;
}

export function NotificationBell({ items, unread, open, onToggle, onMarkAllRead }: Props) {
  return (
    <div className="bell">
      <button className="iconbtn" onClick={onToggle} aria-label={`Notifications, ${unread} unread`} aria-expanded={open}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
        {unread > 0 && <span className="bell__count">{unread}</span>}
      </button>
      {open && (
        <div className="bell__panel" role="dialog" aria-label="Notifications">
          <div className="bell__head">
            <strong>Notifications</strong>
            <Button variant="ghost" small onClick={onMarkAllRead} disabled={unread === 0}>Mark all read</Button>
          </div>
          {items.length === 0 && <p className="hint">You are all caught up.</p>}
          <ul>
            {items.slice(0, 8).map((n) => (
              <li key={n.id} className={`note note--${n.kind} ${n.read ? '' : 'note--unread'}`}>
                <b>{n.title}</b>
                <span>{n.message}</span>
                <time>{timeAgo(n.createdAt)}</time>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
