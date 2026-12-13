import { ApiError } from './ApiError';
import { handleRequest, type HttpMethod } from './mockServer';
import { tokenStore } from './tokenStore';

/**
 * The ONLY door to the network. Features never talk to the mock server directly, so replacing
 * the mock with real `fetch` calls later means editing this single file.
 */
interface NetworkConditions {
  latencyMs: number;
  failureRate: number; // 0..1
}
const conditions: NetworkConditions = { latencyMs: 450, failureRate: 0 };

export function setNetworkConditions(patch: Partial<NetworkConditions>): void {
  Object.assign(conditions, patch);
}
export function getNetworkConditions(): NetworkConditions {
  return { ...conditions };
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function request<T>(method: HttpMethod, url: string, body?: unknown): Promise<T> {
  if (conditions.latencyMs > 0) await sleep(conditions.latencyMs * (0.6 + Math.random() * 0.8));
  if (!url.startsWith('/dev/') && Math.random() < conditions.failureRate) {
    throw new ApiError(503, 'Service temporarily unavailable (simulated network failure)');
  }
  return handleRequest(method, url, body, tokenStore.get()) as T;
}

export const http = {
  get: <T>(url: string) => request<T>('GET', url),
  post: <T>(url: string, body?: unknown) => request<T>('POST', url, body),
  patch: <T>(url: string, body?: unknown) => request<T>('PATCH', url, body),
  put: <T>(url: string, body?: unknown) => request<T>('PUT', url, body),
};
