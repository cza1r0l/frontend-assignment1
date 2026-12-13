import { http } from '@/core/api/httpClient';
import type { AppNotification } from '@/core/types/domain';

export const notificationsApi = {
  list: () => http.get<AppNotification[]>('/notifications'),
  create: (n: AppNotification) => http.post<AppNotification>('/notifications', n),
  markAllRead: () => http.patch<{ ok: boolean }>('/notifications/read-all'),
};
