import { useState } from 'react';
import { NotificationBell } from '../components/NotificationBell';
import { useNotifications } from '../hooks/useNotifications';

export function NotificationBellContainer() {
  const { items, unread, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false); // purely local UI state -> useState, not Redux
  return <NotificationBell items={items} unread={unread} open={open} onToggle={() => setOpen((o) => !o)} onMarkAllRead={markAllRead} />;
}
