import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { NewExperimentInput } from '@/core/types/domain';
import { NewExperimentForm } from '../components/NewExperimentForm';
import { createExperiment, selectExperimentsMeta } from '../experimentsSlice';

export function NewExperimentContainer() {
  const dispatch = useAppDispatch();
  const { createStatus, createError } = useAppSelector(selectExperimentsMeta);
  const submit = async (input: NewExperimentInput): Promise<boolean> => {
    const result = await dispatch(createExperiment(input));
    return createExperiment.fulfilled.match(result);
  };
  return <NewExperimentForm creating={createStatus === 'loading'} error={createError} onSubmit={submit} />;
}
