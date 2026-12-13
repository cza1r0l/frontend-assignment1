import type { AnalyticsSummary } from '@/core/types/domain';
import { num } from '@/shared/lib/format';

export function SummaryCards({ summary }: { summary: AnalyticsSummary }) {
  const items = [
    { label: 'Experiments', value: String(summary.totalExperiments), hint: `${summary.completed} completed · ${summary.failed} failed` },
    { label: 'Running now', value: String(summary.running), hint: 'in the training queue' },
    { label: 'Best AUC', value: num(summary.bestAuc), hint: 'across completed runs' },
    { label: 'Freq. gain on unseen generators', value: `+${summary.meanFrequencyGain} pp`, hint: 'mean accuracy vs spatial baseline' },
  ];
  return (
    <div className="kpis">
      {items.map((i) => (
        <div className="kpi" key={i.label}>
          <span className="kpi__label">{i.label}</span>
          <span className="kpi__value">{i.value}</span>
          <span className="kpi__hint">{i.hint}</span>
        </div>
      ))}
    </div>
  );
}
