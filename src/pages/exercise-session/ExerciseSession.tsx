import { Link, useParams } from 'react-router';
import { Icon } from '../../components/ui/Icon';
import { useExerciseExecution } from './useExerciseExecution';
import { ExecutionHeader } from './components/ExecutionHeader';
import { ExerciseDemonstration } from './components/ExerciseDemonstration';
import { SetsPanel } from './components/SetsPanel';
import './execution.css';

export function ExerciseSession() {
  const { sessionId = '', exerciseId = '' } = useParams();
  const execution = useExerciseExecution(sessionId, exerciseId);
  const { session, prescription, exercise, index, history } = execution;
  if (execution.loadError) return <main className="exercise-session"><Link to="/">Voltar para Home</Link><p role="alert">{execution.loadError}</p></main>;
  if (!execution.loaded) return <main className="exercise-session"><p role="status">Carregando exercício…</p></main>;
  if (!session || !prescription || !exercise) return <main className="exercise-session"><Link to="/">Voltar para Home</Link><p role="alert">Exercício ou sessão indisponível.</p></main>;
  return <main className="exercise-session">
    <ExecutionHeader session={session} index={index} />
    <ExerciseDemonstration exercise={exercise} prescription={prescription} />
    <SetsPanel session={session} prescription={prescription} history={history} onChange={execution.update} />
    {execution.validation && <p className="execution-message" role="alert">{execution.validation}</p>}
    {execution.saveError && <p className="execution-message" role="alert">{execution.saveError}</p>}
    <div className="execution-actions"><button type="button" className="previous-exercise" disabled={index === 0} onClick={execution.goPrevious}><Icon name="back" />Exercício anterior</button><button type="button" className="complete-exercise" disabled={session.status !== 'in_progress'} onClick={execution.complete}>Concluir e avançar<Icon name="next" /></button></div>
  </main>;
}
