import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Spinner } from '@/shared/ui';
import { ProfileForm } from '../components/ProfileForm';
import { selectAuth, updateProfile } from '../authSlice';

export function ProfileContainer() {
  const dispatch = useAppDispatch();
  const { user, profileStatus, profileError } = useAppSelector(selectAuth);
  if (!user) return <Spinner />;
  return (
    <ProfileForm
      user={user}
      saving={profileStatus === 'loading'}
      error={profileError}
      saved={profileStatus === 'succeeded'}
      onSave={(patch) => dispatch(updateProfile(patch))}
    />
  );
}
