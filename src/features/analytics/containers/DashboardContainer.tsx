import { Button, Card, AsyncBoundary } from '@/shared/ui';
import { AucTrendChart } from '../components/AucTrendChart';
import { GeneralizationChart } from '../components/GeneralizationChart';
import { SpectrumChart } from '../components/SpectrumChart';
import { SummaryCards } from '../components/SummaryCards';
import { useAnalytics } from '../hooks/useAnalytics';

export function DashboardContainer() {
  const { data, status, error, updatedAt, reload } = useAnalytics();
  return (
    <AsyncBoundary status={status} error={error} hasData={data !== null} onRetry={reload}>
      {data && (
        <>
          <div className="toolbar">
            <span className="hint">
              {updatedAt ? `Updated ${new Date(updatedAt).toLocaleTimeString()}` : ''}
              {status === 'loading' ? ' · refreshing…' : ''}
            </span>
            <Button variant="ghost" small onClick={reload} disabled={status === 'loading'}>Refresh</Button>
          </div>
          <SummaryCards summary={data.summary} />
          <div className="grid2">
            <Card title="Cross-generator accuracy (trained on ProGAN)">
              <GeneralizationChart rows={data.generalization} />
            </Card>
            <Card title="Radially averaged power spectrum">
              <SpectrumChart points={data.spectrum} />
            </Card>
          </div>
          <Card title="AUC of completed experiments">
            <AucTrendChart points={data.aucTrend} />
          </Card>
          <p className="hint">Illustrative mock data – generated locally, not real experimental results.</p>
        </>
      )}
    </AsyncBoundary>
  );
}
