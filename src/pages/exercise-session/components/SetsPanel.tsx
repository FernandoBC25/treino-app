import type { ExerciseSource, WorkoutExercise } from '../../../features/routine/types';
import type { SetRecord, WorkoutSession } from '../../../features/workout/types';
import { getSetDraft } from '../../../features/workout/execution';
import { SetEntryRow } from './SetEntryRow';

export function SetsPanel({ session, prescription, history, onChange }: {
  session: WorkoutSession; prescription: WorkoutExercise<ExerciseSource>; history: { date: string; sets: SetRecord[] } | null;
  onChange: (setNumber: number, field: 'loadKg' | 'repetitions', value: string) => void;
}) {
  const target = prescription.repetitionTarget.kind === 'fixed' ? String(prescription.repetitionTarget.repetitions) : `${prescription.repetitionTarget.min}–${prescription.repetitionTarget.max}`;
  return <section className="sets-panel" aria-labelledby="sets-heading">
    <h2 id="sets-heading">Séries e repetições</h2>
    <div className="sets-table" role="table" aria-label="Séries prescritas, dados de hoje e último treino">
      <div className="sets-table-header" role="row"><span role="columnheader">Série</span><span role="columnheader">Meta<br /><small>Rep</small></span><span className="set-today-heading" role="columnheader">Hoje</span><span role="columnheader">Último<br /><small>{history ? `${history.date.slice(8, 10)}/${history.date.slice(5, 7)}` : 'Sem histórico'}</small></span></div>
      {Array.from({ length: prescription.sets }, (_, index) => <SetEntryRow key={index + 1} number={index + 1} target={target} draft={getSetDraft(session, prescription.id, index + 1)} previous={history?.sets.find((record) => record.setNumber === index + 1)} disabled={session.status !== 'in_progress'} onChange={(field, value) => onChange(index + 1, field, value)} />)}
    </div>
  </section>;
}
