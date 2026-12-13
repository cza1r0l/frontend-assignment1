import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { ToastStack } from '../components/Toast';
import { selectNotifications, toastDismissed } from '../notificationsSlice';

const TOAST_MS = 5000;

export function ToastHostContainer() {
  const dispatch = useAppDispatch();
  const { items, toastIds } = useAppSelector(selectNotifications);
  const toasts = items.filter((n) => toastIds.includes(n.id));

  useEffect(() => {
    const timers = toastIds.map((id) => setTimeout(() => dispatch(toastDismissed(id)), TOAST_MS));
    return () => timers.forEach(clearTimeout);
  }, [toastIds, dispatch]);

  return <ToastStack toasts={toasts} onDismiss={(id) => dispatch(toastDismissed(id))} />;
}
