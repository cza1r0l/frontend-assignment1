import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { UserPrefs } from '@/core/types/domain';
import { useLoadOnIdle } from '@/shared/hooks/useLoadOnIdle';
import { devChanged, fetchPrefs, savePrefs, selectSettings } from '../settingsSlice';
import type { DevSettings } from '../devStorage';

export function usePrefs() {
  const dispatch = useAppDispatch();
  const s = useAppSelector(selectSettings);
  const reload = useCallback(() => dispatch(fetchPrefs()), [dispatch]);
  useLoadOnIdle(s.status, reload);
  return {
    ...s,
    reload,
    save: useCallback((p: UserPrefs) => dispatch(savePrefs(p)), [dispatch]),
    changeDev: useCallback((p: Partial<DevSettings>) => dispatch(devChanged(p)), [dispatch]),
  };
}
