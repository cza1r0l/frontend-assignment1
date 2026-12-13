export type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export function toErrorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  return typeof e === 'string' ? e : 'Unexpected error';
}
