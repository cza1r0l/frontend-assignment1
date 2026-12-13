import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useLoadOnIdle } from '@/shared/hooks/useLoadOnIdle';
import { fetchNotifications, markAllRead, selectNotifications, selectUnreadCount } from '../notificationsSlice';

export function useNotifications() {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector(selectNotifications);
  const unread = useAppSelector(selectUnreadCount);
  useLoadOnIdle(status, () => dispatch(fetchNotifications()));
  return {
    items,
    unread,
    status,
    error,
    markAllRead: useCallback(() => dispatch(markAllRead()), [dispatch]),
  };
}
