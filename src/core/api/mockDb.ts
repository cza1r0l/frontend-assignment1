import type {
  AppNotification,
  Experiment,
  GeneralizationRow,
  SpectrumPoint,
  User,
  UserPrefs,
} from '@/core/types/domain';

/**
 * ILLUSTRATIVE MOCK DATA – numbers below are NOT real experimental results.
 * They only imitate the qualitative pattern reported in the literature:
 * a spatial CNN trained on ProGAN generalises poorly to diffusion models,
 * whereas frequency-domain features transfer better.
 */

export interface StoredUser extends User {
  password: string;
}

export interface DbShape {
  users: StoredUser[];
  experiments: Experiment[];
  notifications: AppNotification[];
  prefs: UserPrefs;
}

const DB_KEY = 'ffd.mockdb.v1';

const daysAgo = (d: number): string => new Date(Date.now() - d * 86_400_000).toISOString();

function seed(): DbShape {
  return {
    users: [
      {
        id: 'u1',
        name: 'Amir Amrassen',
        email: 'amir@aitu.edu.kz',
        password: 'password123',
        affiliation: 'Astana IT University',
        role: 'MSc Researcher',
      },
    ],
    experiments: [
      { id: 'e1', name: 'Spatial ResNet-50 baseline', architecture: 'ResNet-50 (spatial baseline)', dataset: 'ProGAN-20class + LSUN', trainGenerator: 'ProGAN', status: 'completed', auc: 0.912, accuracy: 0.884, createdAt: daysAgo(30), notes: 'Reference model for the cross-generator benchmark.' },
      { id: 'e2', name: 'DCT-CNN on 8x8 blocks', architecture: 'DCT-CNN', dataset: 'ProGAN-20class + LSUN', trainGenerator: 'ProGAN', status: 'completed', auc: 0.947, accuracy: 0.921, createdAt: daysAgo(24), notes: 'Block-wise DCT coefficients fed to a small CNN.' },
      { id: 'e3', name: 'Azimuthal FFT spectrum + Transformer', architecture: 'FFT-Spectrum Transformer', dataset: 'GenImage subset', trainGenerator: 'Stable Diffusion', status: 'completed', auc: 0.936, accuracy: 0.903, createdAt: daysAgo(17), notes: '1-D radial power spectrum as token sequence.' },
      { id: 'e4', name: 'Wavelet-CNN, Haar 3 levels', architecture: 'Wavelet-CNN', dataset: 'GenImage subset', trainGenerator: 'ADM', status: 'running', auc: null, accuracy: null, createdAt: daysAgo(6), notes: 'Checking sensitivity to JPEG compression.' },
      { id: 'e5', name: 'DCT-CNN with spectral dropout', architecture: 'DCT-CNN', dataset: 'ProGAN-20class + LSUN', trainGenerator: 'ProGAN', status: 'failed', auc: null, accuracy: null, createdAt: daysAgo(9), notes: 'Diverged after epoch 3 – lower the learning rate.' },
      { id: 'e6', name: 'Hybrid spatial+frequency fusion', architecture: 'DCT-CNN', dataset: 'GenImage subset', trainGenerator: 'Stable Diffusion', status: 'planned', auc: null, accuracy: null, createdAt: daysAgo(3), notes: 'Late fusion of ResNet and DCT branches.' },
      { id: 'e7', name: 'Robustness to resize/blur augmentation', architecture: 'Wavelet-CNN', dataset: 'ProGAN-20class + LSUN', trainGenerator: 'ProGAN', status: 'planned', auc: null, accuracy: null, createdAt: daysAgo(2), notes: 'Ablation on augmentation strength.' },
    ],
    notifications: [
      { id: 'n1', kind: 'success', title: 'Experiment completed', message: '"Azimuthal FFT spectrum + Transformer" finished with AUC 0.936.', createdAt: daysAgo(17), read: true },
      { id: 'n2', kind: 'error', title: 'Experiment failed', message: '"DCT-CNN with spectral dropout" diverged after epoch 3.', createdAt: daysAgo(9), read: false },
    ],
    prefs: { notifyOnCompleted: true, notifyOnFailed: true, autoRefreshAnalytics: true },
  };
}

export const GENERALIZATION: GeneralizationRow[] = [
  { generator: 'ProGAN', family: 'GAN', baseline: 99.1, frequency: 97.8 },
  { generator: 'StyleGAN2', family: 'GAN', baseline: 96.4, frequency: 95.2 },
  { generator: 'BigGAN', family: 'GAN', baseline: 83.7, frequency: 92.1 },
  { generator: 'CycleGAN', family: 'GAN', baseline: 87.2, frequency: 93.4 },
  { generator: 'ADM', family: 'Diffusion', baseline: 61.3, frequency: 88.9 },
  { generator: 'GLIDE', family: 'Diffusion', baseline: 64.8, frequency: 90.2 },
  { generator: 'Stable Diffusion', family: 'Diffusion', baseline: 58.9, frequency: 86.5 },
  { generator: 'Midjourney', family: 'Diffusion', baseline: 55.4, frequency: 83.7 },
  { generator: 'DALL·E 2', family: 'Diffusion', baseline: 60.2, frequency: 85.9 },
];

/** Radially averaged log-power spectrum (relative dB). GAN up-sampling leaves periodic peaks at high frequencies. */
export function buildSpectrum(): SpectrumPoint[] {
  const pts: SpectrumPoint[] = [];
  for (let i = 1; i <= 25; i++) {
    const f = i / 25;
    const real = 4 - 9 * Math.pow(f, 0.55);
    const gan = real + (f > 0.45 ? 1.9 * Math.abs(Math.sin(f * Math.PI * 9)) : 0.12 * Math.sin(f * 30));
    const diffusion = real - (f > 0.6 ? (2.6 * (f - 0.6)) / 0.4 : 0) + 0.1 * Math.sin(f * 21);
    pts.push({
      frequency: Number(f.toFixed(2)),
      real: Number(real.toFixed(2)),
      gan: Number(gan.toFixed(2)),
      diffusion: Number(diffusion.toFixed(2)),
    });
  }
  return pts;
}

let db: DbShape = load();

function load(): DbShape {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as DbShape;
  } catch {
    /* fall through to seed */
  }
  return seed();
}

export function getDb(): DbShape {
  return db;
}

export function saveDb(): void {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    /* ignore */
  }
}

export function resetDb(): void {
  db = seed();
  saveDb();
}
