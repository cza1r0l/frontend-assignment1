import type { ReactNode } from 'react';
import type { AsyncStatus } from '@/shared/lib/async';
import { EmptyState, ErrorState, Spinner } from './primitives';

interface Props {
  status: AsyncStatus;
  error: string | null;
  hasData: boolean;
  isEmpty?: boolean;
  emptyMessage?: string;
  onRetry: () => void;
  children: ReactNode;
}

/**
 * One place that turns the (idle | loading | succeeded | failed) state machine into UI.
 * Every data-driven container wraps its presenters in it, so loading/error handling is uniform.
 */
export function AsyncBoundary({ status, error, hasData, isEmpty, emptyMessage = 'Nothing here yet.', onRetry, children }: Props) {
  if (status === 'failed' && !hasData) return <ErrorState message={error ?? 'Request failed'} onRetry={onRetry} />;
  if ((status === 'idle' || status === 'loading') && !hasData) return <Spinner />;
  if (isEmpty) return <EmptyState message={emptyMessage} />;
  return (
    <>
      {status === 'failed' && <ErrorState message={`Could not refresh: ${error ?? 'request failed'}`} onRetry={onRetry} />}
      {children}
    </>
  );
}
