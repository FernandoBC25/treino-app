import { Icon } from '../../../components/ui/Icon';
import { selectProgress } from '../../../features/workout/state/selectors';
import type { WorkoutSession } from '../../../features/workout/types';

export function ReviewHeader({ session, onBack }: { session: WorkoutSession; onBack: () => void }) {
  const progress = selectProgress(session);
  return <header className="review-header">
    <button type="button" aria-label="Voltar à etapa anterior" onClick={onBack}><Icon name="back" /></button>
    <div><strong>{session.prescription.name}</strong><span>Avaliação</span></div>
    <span>{progress.completedSteps} de {progress.totalSteps}</span>
    <div className="review-progress"><div role="progressbar" aria-label="Progresso do treino" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percentage}><span style={{ width: `${progress.percentage}%` }} /></div><span>{progress.percentage}%</span></div>
  </header>;
}

