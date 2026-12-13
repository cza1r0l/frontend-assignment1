import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { ExperimentStatus } from '@/core/types/domain';
import { useLoadOnIdle } from '@/shared/hooks/useLoadOnIdle';
import {
  fetchExperiments,
  filtersChanged,
  selectAllExperiments,
  selectExperimentsMeta,
  selectGroupedByStatus,
  updateExperimentStatus,
  type ExperimentFilters,
} from '../experimentsSlice';

/** Reusable data hook: selects, lazily loads and exposes intent-level actions. */
export function useExperiments() {
  const dispatch = useAppDispatch();
  const meta = useAppSelector(selectExperimentsMeta);
  const total = useAppSelector(selectAllExperiments).length;
  const grouped = useAppSelector(selectGroupedByStatus);

  const reload = useCallback(() => dispatch(fetchExperiments()), [dispatch]);
  useLoadOnIdle(meta.status, reload);

  return {
    grouped,
    total,
    status: meta.status,
    error: meta.error,
    filters: meta.filters,
    pendingIds: meta.pendingIds,
    reload,
    changeStatus: useCallback((id: string, status: ExperimentStatus) => dispatch(updateExperimentStatus({ id, status })), [dispatch]),
    setFilters: useCallback((p: Partial<ExperimentFilters>) => dispatch(filtersChanged(p)), [dispatch]),
  };
}
