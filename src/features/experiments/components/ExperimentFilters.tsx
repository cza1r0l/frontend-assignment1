import { EXPERIMENT_STATUSES } from '@/core/types/domain';
import type { ExperimentFilters as Filters } from '../experimentsSlice';
import { STATUS_META } from '../model/statusMeta';

export function ExperimentFilters({ filters, onChange }: { filters: Filters; onChange: (p: Partial<Filters>) => void }) {
  return (
    <div className="filters">
      <input
        type="search"
        placeholder="Search by name, architecture, dataset…"
        value={filters.query}
        onChange={(e) => onChange({ query: e.target.value })}
        aria-label="Search experiments"
      />
      <select value={filters.status} onChange={(e) => onChange({ status: e.target.value as Filters['status'] })} aria-label="Filter by status">
        <option value="all">All statuses</option>
        {EXPERIMENT_STATUSES.map((s) => (
          <option key={s} value={s}>{STATUS_META[s].label}</option>
        ))}
      </select>
    </div>
  );
}
