import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useLoadOnIdle } from '@/shared/hooks/useLoadOnIdle';
import { fetchAnalytics, selectAnalytics } from '../analyticsSlice';

export function useAnalytics() {
  const dispatch = useAppDispatch();
  const { data, status, error, updatedAt } = useAppSelector(selectAnalytics);
  const reload = useCallback(() => dispatch(fetchAnalytics()), [dispatch]);
  useLoadOnIdle(status, reload);
  return { data, status, error, updatedAt, reload };
}
