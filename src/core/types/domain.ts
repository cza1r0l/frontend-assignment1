/** Domain contracts shared between the (mock) backend and every feature. */

export type ExperimentStatus = 'planned' | 'running' | 'completed' | 'failed';
export const EXPERIMENT_STATUSES: ExperimentStatus[] = ['planned', 'running', 'completed', 'failed'];

/** Allowed lifecycle transitions – enforced by the server AND used by the UI to render actions. */
export const ALLOWED_TRANSITIONS: Record<ExperimentStatus, ExperimentStatus[]> = {
  planned: ['running'],
  running: ['completed', 'failed'],
  completed: [],
  failed: ['planned'],
};

export const ARCHITECTURES = [
  'ResNet-50 (spatial baseline)',
  'DCT-CNN',
  'FFT-Spectrum Transformer',
  'Wavelet-CNN',
] as const;
export type Architecture = (typeof ARCHITECTURES)[number];

export interface Experiment {
  id: string;
  name: string;
  architecture: Architecture;
  dataset: string;
  trainGenerator: string;
  status: ExperimentStatus;
  auc: number | null;
  accuracy: number | null;
  createdAt: string; // ISO
  notes: string;
}

export interface NewExperimentInput {
  name: string;
  architecture: Architecture;
  dataset: string;
  trainGenerator: string;
  notes: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  affiliation: string;
  role: string;
}
export interface AuthResponse {
  user: User;
  token: string;
}
export type ProfileUpdate = Pick<User, 'name' | 'affiliation' | 'role'>;

export type NotificationKind = 'success' | 'error' | 'info';
export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface UserPrefs {
  notifyOnCompleted: boolean;
  notifyOnFailed: boolean;
  autoRefreshAnalytics: boolean;
}

export interface AnalyticsSummary {
  totalExperiments: number;
  running: number;
  completed: number;
  failed: number;
  bestAuc: number | null;
  /** Mean accuracy gain (percentage points) of frequency model over baseline on all generators. */
  meanFrequencyGain: number;
}
export interface GeneralizationRow {
  generator: string;
  family: 'GAN' | 'Diffusion';
  baseline: number;
  frequency: number;
}
export interface SpectrumPoint {
  frequency: number;
  real: number;
  gan: number;
  diffusion: number;
}
export interface AucTrendPoint {
  name: string;
  auc: number;
}
export interface AnalyticsBundle {
  summary: AnalyticsSummary;
  generalization: GeneralizationRow[];
  spectrum: SpectrumPoint[];
  aucTrend: AucTrendPoint[];
}
