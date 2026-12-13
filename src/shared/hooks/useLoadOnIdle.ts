import { useEffect } from 'react';
import type { AsyncStatus } from '@/shared/lib/async';

/** Triggers `load` once while the slice is still 'idle' (first mount of any consumer). */
export function useLoadOnIdle(status: AsyncStatus, load: () => void): void {
  useEffect(() => {
    if (status === 'idle') load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);
}
