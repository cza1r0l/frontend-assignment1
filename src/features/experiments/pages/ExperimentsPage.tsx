import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Card } from '@/shared/ui';
import { ExperimentBoardContainer } from '../containers/ExperimentBoardContainer';
import { NewExperimentContainer } from '../containers/NewExperimentContainer';

export default function ExperimentsPage() {
  useDocumentTitle('Experiments');
  return (
    <div className="page">
      <h2 className="page__title">Experiments</h2>
      <Card title="New experiment">
        <NewExperimentContainer />
      </Card>
      <ExperimentBoardContainer />
    </div>
  );
}
