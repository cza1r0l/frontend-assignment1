import { DevToolsPanel } from '../components/DevToolsPanel';
import { usePrefs } from '../hooks/usePrefs';
import { settingsApi } from '../settingsApi';

export function DevToolsContainer() {
  const { dev, changeDev } = usePrefs();
  const reset = async () => {
    await settingsApi.resetDemoData();
    window.location.reload();
  };
  return <DevToolsPanel dev={dev} onChange={changeDev} onResetData={reset} />;
}
