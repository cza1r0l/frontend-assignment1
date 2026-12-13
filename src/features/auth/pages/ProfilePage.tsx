import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Card } from '@/shared/ui';
import { ProfileContainer } from '../containers/ProfileContainer';

export default function ProfilePage() {
  useDocumentTitle('Profile');
  return (
    <div className="page page--narrow">
      <h2 className="page__title">Profile</h2>
      <Card title="Researcher profile">
        <ProfileContainer />
      </Card>
    </div>
  );
}
