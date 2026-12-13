import { AsyncBoundary } from '@/shared/ui';
import { ExperimentBoard } from '../components/ExperimentBoard';
import { ExperimentFilters } from '../components/ExperimentFilters';
import { useExperiments } from '../hooks/useExperiments';

/** Container: connects the store to presenters and wraps them in the loading/error boundary. */
export function ExperimentBoardContainer() {
  const { grouped, total, status, error, filters, pendingIds, reload, changeStatus, setFilters } = useExperiments();
  return (
    <>
      <ExperimentFilters filters={filters} onChange={setFilters} />
      <AsyncBoundary status={status} error={error} hasData={total > 0} isEmpty={status === 'succeeded' && total === 0} emptyMessage="No experiments yet – add the first one above." onRetry={reload}>
        <ExperimentBoard grouped={grouped} pendingIds={pendingIds} onChangeStatus={changeStatus} />
      </AsyncBoundary>
    </>
  );
}
