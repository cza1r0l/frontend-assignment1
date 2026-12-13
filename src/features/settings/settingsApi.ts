import { http } from '@/core/api/httpClient';
import type { UserPrefs } from '@/core/types/domain';

export const settingsApi = {
  get: () => http.get<UserPrefs>('/settings'),
  save: (prefs: UserPrefs) => http.put<UserPrefs>('/settings', prefs),
  resetDemoData: () => http.post<{ ok: boolean }>('/dev/reset'),
};
