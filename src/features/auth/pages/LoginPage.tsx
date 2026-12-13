import { APP_NAME } from '@/core/config';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Card } from '@/shared/ui';
import { LoginContainer } from '../containers/LoginContainer';

export default function LoginPage() {
  useDocumentTitle('Sign in');
  return (
    <div className="login">
      <div className="login__brand">
        <span className="logo" aria-hidden>∿</span>
        <h1>{APP_NAME}</h1>
        <p>Experiment tracker for synthetic-image detection research with frequency-domain networks.</p>
      </div>
      <Card title="Sign in">
        <LoginContainer />
      </Card>
    </div>
  );
}
