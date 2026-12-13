import { http } from '@/core/api/httpClient';
import type { AuthResponse, ProfileUpdate, User } from '@/core/types/domain';

export const authApi = {
  login: (credentials: { email: string; password: string }) => http.post<AuthResponse>('/auth/login', credentials),
  me: () => http.get<User>('/auth/me'),
  updateProfile: (patch: ProfileUpdate) => http.patch<User>('/users/me', patch),
};
