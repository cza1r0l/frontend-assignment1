import type { ExperimentStatus } from '@/core/types/domain';

export const STATUS_META: Record<ExperimentStatus, { label: string; tone: 'neutral' | 'info' | 'success' | 'danger' }> = {
  planned: { label: 'Planned', tone: 'neutral' },
  running: { label: 'Running', tone: 'info' },
  completed: { label: 'Completed', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
};

/** Button label for moving an experiment *into* the given status. */
export const ACTION_LABEL: Record<ExperimentStatus, string> = {
  planned: 'Re-queue',
  running: 'Start',
  completed: 'Mark completed',
  failed: 'Mark failed',
};
