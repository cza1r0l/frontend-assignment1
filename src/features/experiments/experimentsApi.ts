import { http } from '@/core/api/httpClient';
import type { Experiment, ExperimentStatus, NewExperimentInput } from '@/core/types/domain';

export const experimentsApi = {
  list: () => http.get<Experiment[]>('/experiments'),
  create: (input: NewExperimentInput) => http.post<Experiment>('/experiments', input),
  updateStatus: (id: string, status: ExperimentStatus) => http.patch<Experiment>(`/experiments/${id}/status`, { status }),
};
