import { useState, type FormEvent } from 'react';
import { DEMO_CREDENTIALS } from '@/core/config';
import { Button } from '@/shared/ui';

interface Props {
  loading: boolean;
  error: string | null;
  onSubmit: (email: string, password: string) => void;
}

/** Presenter: renders markup and local field state only – no store access, no routing. */
export function LoginForm({ loading, error, onSubmit }: Props) {
  const [email, setEmail] = useState<string>(DEMO_CREDENTIALS.email);
  const [password, setPassword] = useState<string>(DEMO_CREDENTIALS.password);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(email, password);
  };

  return (
    <form className="form" onSubmit={submit}>
      <label>
        E-mail
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
      </label>
      <label>
        Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
      </label>
      {error && <p className="form__error" role="alert">{error}</p>}
      <Button type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</Button>
      <p className="hint">Demo account is pre-filled: {DEMO_CREDENTIALS.email} / {DEMO_CREDENTIALS.password}</p>
    </form>
  );
}
