import type { Exercise } from '../../../features/routine/types';
import type { WorkoutSession } from '../../../features/workout/types';
import { presentExercise } from '../../../features/workout/customPresentation';
import { HistoryDetailIcon } from './HistoryDetailIcon';
import { HistoryCardioPanel } from './HistoryCardioPanel';
import { formatHistoryNumber as number } from '../historyFormat';
import '../history-detail.css';

export function SessionHistoryDetails({ session, catalog }: { session: WorkoutSession; catalog: Exercise[] }) {
  return <>
    <section className="history-exercises-section" aria-labelledby="history-exercises"><h2 id="history-exercises" className="history-section-heading"><HistoryDetailIcon name="dumbbell" />Exercícios registrados</h2>
      {session.prescription.exercises.map((plan) => {
        const execution = session.exercises.find((item) => item.prescriptionId === plan.id)!;
        const drafts = execution.drafts?.filter((draft) => !execution.sets.some((set) => set.setNumber === draft.setNumber) && (draft.loadKg.trim() || draft.repetitions.trim())) ?? [];
        return <article className="history-recorded-exercise" key={plan.id}>
          <div className="history-exercise-heading"><h3>{presentExercise(plan, catalog)?.name ?? 'Exercício do snapshot'}</h3><span>{execution.sets.length} {execution.sets.length === 1 ? 'série registrada' : 'séries registradas'}</span></div>
          {execution.sets.length === 0 ? <p className="history-empty-sets">Nenhuma série registrada</p> : <table><caption className="history-visually-hidden">Séries de {presentExercise(plan, catalog)?.name ?? 'exercício'}</caption><thead><tr><th scope="col">Série</th><th scope="col">Repetições</th><th scope="col">Carga (kg)</th></tr></thead><tbody>
            {execution.sets.map((set) => <tr key={set.setNumber}><th scope="row">{set.setNumber}</th><td>{set.repetitions}</td><td>{number(set.loadKg)}</td></tr>)}
          </tbody></table>}
          {drafts.map((draft) => <p key={draft.setNumber} className="history-set-draft">Rascunho da série {draft.setNumber}: {draft.repetitions || '—'} rep · {draft.loadKg || '—'} kg</p>)}
        </article>;
      })}
    </section>
    <HistoryCardioPanel session={session} />
    {session.review?.notes && <section className="history-comment-section" aria-labelledby="history-comment"><h2 id="history-comment" className="history-section-heading"><HistoryDetailIcon name="comment" />Comentário do treino</h2><div className="history-comment-card"><p className="history-notes">{session.review.notes}</p></div></section>}
  </>;
}
