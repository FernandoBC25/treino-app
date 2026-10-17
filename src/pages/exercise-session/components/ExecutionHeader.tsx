import { Link, generatePath } from 'react-router';
import type { WorkoutSession } from '../../../features/workout/types';
import { selectProgress } from '../../../features/workout/state/selectors';
import { routePaths } from '../../../app/routePaths';
import { Icon } from '../../../components/ui/Icon';

export function ExecutionHeader({ session, index }: { session: WorkoutSession; index: number }) {
  const progress = selectProgress(session);
  return <header className="execution-header">
    <Link to={generatePath(routePaths.sessionSummary, { sessionId: session.id })} className="execution-back" aria-label="Voltar ao resumo"><Icon name="back" /></Link>
    <div className="execution-heading"><p>{session.prescription.name}</p><span>Exercício {index + 1} de {session.prescription.exercises.length}</span></div>
    <div className="execution-progress"><progress max={100} value={progress.percentage} aria-label="Progresso da sessão" /><span>{progress.percentage}%</span></div>
  </header>;
}
