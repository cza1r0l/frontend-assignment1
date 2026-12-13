import { useEffect, useState, type FormEvent } from 'react';
import type { ProfileUpdate, User } from '@/core/types/domain';
import { Button } from '@/shared/ui';

interface Props {
  user: User;
  saving: boolean;
  error: string | null;
  saved: boolean;
  onSave: (patch: ProfileUpdate) => void;
}

export function ProfileForm({ user, saving, error, saved, onSave }: Props) {
  const [draft, setDraft] = useState<ProfileUpdate>({ name: user.name, affiliation: user.affiliation, role: user.role });
  useEffect(() => setDraft({ name: user.name, affiliation: user.affiliation, role: user.role }), [user]);

  const field = (key: keyof ProfileUpdate, label: string) => (
    <label>
      {label}
      <input value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />
    </label>
  );
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSave(draft);
  };

  return (
    <form className="form" onSubmit={submit}>
      <label>
        E-mail
        <input value={user.email} disabled />
      </label>
      {field('name', 'Full name')}
      {field('affiliation', 'Affiliation')}
      {field('role', 'Role')}
      {error && <p className="form__error" role="alert">{error}</p>}
      {saved && !saving && !error && <p className="form__ok">Profile saved.</p>}
      <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</Button>
    </form>
  );
}
