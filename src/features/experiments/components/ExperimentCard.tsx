import { ALLOWED_TRANSITIONS, type Experiment, type ExperimentStatus } from '@/core/types/domain';
import { Badge, Button } from '@/shared/ui';
import { num, pct } from '@/shared/lib/format';
import { ACTION_LABEL, STATUS_META } from '../model/statusMeta';

interface Props {
  experiment: Experiment;
  busy: boolean;
  onChangeStatus: (id: string, status: ExperimentStatus) => void;
}

export function ExperimentCard({ experiment: e, busy, onChangeStatus }: Props) {
  const meta = STATUS_META[e.status];
  return (
    <article className="exp" aria-busy={busy}>
      <div className="exp__top">
        <h4>{e.name}</h4>
        <Badge tone={meta.tone}>{meta.label}</Badge>
      </div>
      <p className="exp__meta">{e.architecture}</p>
      <p className="exp__meta">{e.dataset} · trained on {e.trainGenerator}</p>
      {e.status === 'completed' && (
        <p className="exp__metrics">
          <span>AUC <b>{num(e.auc)}</b></span>
          <span>Acc <b>{pct(e.accuracy)}</b></span>
        </p>
      )}
      {e.notes && <p className="exp__notes">{e.notes}</p>}
      <div className="exp__actions">
        {ALLOWED_TRANSITIONS[e.status].map((next) => (
          <Button
            key={next}
            small
            variant={next === 'failed' ? 'danger' : next === 'planned' ? 'ghost' : 'primary'}
            disabled={busy}
            onClick={() => onChangeStatus(e.id, next)}
          >
            {busy ? '…' : ACTION_LABEL[next]}
          </Button>
        ))}
      </div>
    </article>
  );
}
