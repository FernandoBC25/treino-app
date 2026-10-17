import { Icon } from '../../../components/ui/Icon';
import { selectProgress } from '../../../features/workout/state/selectors';
import type { WorkoutSession } from '../../../features/workout/types';

export function CardioHeader({ session, onBack }: { session: WorkoutSession; onBack: () => void }) {
  const progress = selectProgress(session);
  return <header className="cardio-header">
    <button type="button" aria-label="Voltar ao exercício anterior" onClick={onBack}><Icon name="back" /></button>
    <div className="cardio-heading"><strong>{session.prescription.name}</strong><span>Cardio</span></div>
    <span className="cardio-count">{progress.completedSteps} de {progress.totalSteps}</span>
    <div className="cardio-progress"><div role="progressbar" aria-label="Progresso do treino" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percentage}><span style={{ width: `${progress.percentage}%` }} /></div><span>{progress.percentage}%</span></div>
  </header>;
}

