import { useEffect, useState } from 'react';
import type { UserPrefs } from '@/core/types/domain';
import { Button } from '@/shared/ui';

interface Props {
  prefs: UserPrefs;
  saving: boolean;
  error: string | null;
  saved: boolean;
  onSave: (p: UserPrefs) => void;
}

const FIELDS: { key: keyof UserPrefs; label: string; hint: string }[] = [
  { key: 'notifyOnCompleted', label: 'Notify when an experiment completes', hint: 'Success toast + entry in the bell menu.' },
  { key: 'notifyOnFailed', label: 'Notify when an experiment fails', hint: 'Error toast + entry in the bell menu.' },
  { key: 'autoRefreshAnalytics', label: 'Auto-refresh dashboard after status changes', hint: 'Dashboard reloads when experiments change.' },
];

export function PrefsForm({ prefs, saving, error, saved, onSave }: Props) {
  const [draft, setDraft] = useState(prefs);
  useEffect(() => setDraft(prefs), [prefs]);
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); onSave(draft); }}>
      {FIELDS.map((f) => (
        <label className="toggle" key={f.key}>
          <input type="checkbox" checked={draft[f.key]} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.checked })} />
          <span><b>{f.label}</b><small>{f.hint}</small></span>
        </label>
      ))}
      {error && <p className="form__error" role="alert">{error}</p>}
      {saved && !saving && !error && <p className="form__ok">Preferences saved.</p>}
      <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save preferences'}</Button>
    </form>
  );
}
