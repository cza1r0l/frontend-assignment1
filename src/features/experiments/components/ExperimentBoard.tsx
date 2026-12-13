import { EXPERIMENT_STATUSES, type Experiment, type ExperimentStatus } from '@/core/types/domain';
import { STATUS_META } from '../model/statusMeta';
import { ExperimentCard } from './ExperimentCard';

interface Props {
  grouped: Record<ExperimentStatus, Experiment[]>;
  pendingIds: string[];
  onChangeStatus: (id: string, status: ExperimentStatus) => void;
}

/** Presenter: a four-column board. Knows nothing about Redux. */
export function ExperimentBoard({ grouped, pendingIds, onChangeStatus }: Props) {
  return (
    <div className="board">
      {EXPERIMENT_STATUSES.map((status) => (
        <div className="board__col" key={status}>
          <h3>
            {STATUS_META[status].label} <span className="count">{grouped[status].length}</span>
          </h3>
          {grouped[status].map((e) => (
            <ExperimentCard key={e.id} experiment={e} busy={pendingIds.includes(e.id)} onChangeStatus={onChangeStatus} />
          ))}
          {grouped[status].length === 0 && <p className="board__empty">No experiments</p>}
        </div>
      ))}
    </div>
  );
}
