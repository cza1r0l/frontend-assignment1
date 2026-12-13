import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useTheme } from '@/shared/theme/ThemeContext';
import { Button, Card } from '@/shared/ui';
import { DevToolsContainer } from '../containers/DevToolsContainer';
import { PrefsContainer } from '../containers/PrefsContainer';

export default function SettingsPage() {
  useDocumentTitle('Settings');
  const { theme, toggle } = useTheme();
  return (
    <div className="page page--narrow">
      <h2 className="page__title">Settings</h2>
      <Card title="Notifications & dashboard">
        <PrefsContainer />
      </Card>
      <Card title="Appearance">
        <Button variant="ghost" onClick={toggle}>Switch to {theme === 'light' ? 'dark' : 'light'} theme</Button>
      </Card>
      <Card title="Developer tools (mock network)">
        <DevToolsContainer />
      </Card>
    </div>
  );
}
