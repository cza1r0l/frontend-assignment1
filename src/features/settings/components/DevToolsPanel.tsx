import { Button } from '@/shared/ui';
import type { DevSettings } from '../devStorage';

interface Props {
  dev: DevSettings;
  onChange: (p: Partial<DevSettings>) => void;
  onResetData: () => void;
}

export function DevToolsPanel({ dev, onChange, onResetData }: Props) {
  return (
    <div className="form">
      <label>
        Simulated API latency: <b>{dev.latencyMs} ms</b>
        <input type="range" min={0} max={2000} step={50} value={dev.latencyMs} onChange={(e) => onChange({ latencyMs: Number(e.target.value) })} />
      </label>
      <label className="toggle">
        <input type="checkbox" checked={dev.failureRate > 0} onChange={(e) => onChange({ failureRate: e.target.checked ? 1 : 0 })} />
        <span><b>Simulate network failures (every request fails)</b><small>Switch it on, open a page to see the error state, switch it off and press “Try again”.</small></span>
      </label>
      <div>
        <Button variant="danger" onClick={onResetData}>Reset demo data</Button>
      </div>
    </div>
  );
}
