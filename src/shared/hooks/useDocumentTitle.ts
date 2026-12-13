import { useEffect } from 'react';
import { APP_NAME } from '@/core/config';

export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} · ${APP_NAME}`;
  }, [title]);
}
