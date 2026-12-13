import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { DashboardContainer } from '../containers/DashboardContainer';

export default function DashboardPage() {
  useDocumentTitle('Dashboard');
  return (
    <div className="page">
      <h2 className="page__title">Dashboard</h2>
      <DashboardContainer />
    </div>
  );
}
