import { useState, type FormEvent } from 'react';
import { ARCHITECTURES, type Architecture, type NewExperimentInput } from '@/core/types/domain';
import { Button } from '@/shared/ui';

interface Props {
  creating: boolean;
  error: string | null;
  /** resolves to true when the experiment was created (form then resets) */
  onSubmit: (input: NewExperimentInput) => Promise<boolean>;
}

const EMPTY: NewExperimentInput = { name: '', architecture: ARCHITECTURES[1], dataset: 'GenImage subset', trainGenerator: 'ProGAN', notes: '' };

export function NewExperimentForm({ creating, error, onSubmit }: Props) {
  const [draft, setDraft] = useState<NewExperimentInput>(EMPTY);
  const set = <K extends keyof NewExperimentInput>(k: K, v: NewExperimentInput[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (await onSubmit(draft)) setDraft(EMPTY);
  };

  return (
    <form className="form form--grid" onSubmit={submit}>
      <label className="span2">
        Experiment name
        <input value={draft.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. DCT-CNN, JPEG-robust training" required />
      </label>
      <label>
        Architecture
        <select value={draft.architecture} onChange={(e) => set('architecture', e.target.value as Architecture)}>
          {ARCHITECTURES.map((a) => <option key={a}>{a}</option>)}
        </select>
      </label>
      <label>
        Training generator
        <input value={draft.trainGenerator} onChange={(e) => set('trainGenerator', e.target.value)} />
      </label>
      <label>
        Dataset
        <input value={draft.dataset} onChange={(e) => set('dataset', e.target.value)} />
      </label>
      <label>
        Notes
        <input value={draft.notes} onChange={(e) => set('notes', e.target.value)} />
      </label>
      {error && <p className="form__error span2" role="alert">{error}</p>}
      <div className="span2">
        <Button type="submit" disabled={creating}>{creating ? 'Creating…' : 'Add experiment'}</Button>
      </div>
    </form>
  );
}
