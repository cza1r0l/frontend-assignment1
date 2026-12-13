import { AsyncBoundary } from '@/shared/ui';
import { PrefsForm } from '../components/PrefsForm';
import { usePrefs } from '../hooks/usePrefs';

export function PrefsContainer() {
  const { prefs, status, error, save, saveStatus, saveError, reload } = usePrefs();
  return (
    <AsyncBoundary status={status} error={error} hasData={status === 'succeeded'} onRetry={reload}>
      <PrefsForm prefs={prefs} saving={saveStatus === 'loading'} error={saveError} saved={saveStatus === 'succeeded'} onSave={save} />
    </AsyncBoundary>
  );
}
