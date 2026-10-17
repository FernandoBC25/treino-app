import { muscleGroupLabels as groupLabels } from '../../features/routine/editing';
import { Link, useParams } from 'react-router';
import { Icon } from '../../components/ui/Icon';
import { buildExerciseGroups } from '../../features/workout/summary';
import { useWorkoutSummary } from './useWorkoutSummary';
import { SummaryHeader } from './components/SummaryHeader';
import { WorkoutSection } from './components/WorkoutSection';
import { CardioSummaryCard } from './components/CardioSummaryCard';
import './summary.css';

export function WorkoutSummary() {
  const { sessionId = '' } = useParams(); const { data, loadError, start } = useWorkoutSummary(sessionId);
  if (loadError) return <main className="workout-summary"><Link to="/">Voltar para Home</Link><p role="alert">{loadError}</p></main>;
  if (!data) return <main className="workout-summary"><p role="status">Carregando seu treino…</p></main>;
  const { session } = data; const workout = session.prescription;
  const groups = buildExerciseGroups(workout, data.exercises, session.exercises);
  return <main className="workout-summary">
    <SummaryHeader name={data.user.name} date={session.scheduledDate} />
    <div className="summary-workout-title"><span className="summary-workout-symbol"><Icon name="dumbbell" /></span><div><p>Treino da sessão</p><h1>{workout.name}</h1><p>{workout.muscleGroups.map((group) => groupLabels[group as keyof typeof groupLabels] ?? group).join(' · ')}</p></div></div>
    {groups.map((group) => <WorkoutSection key={group.key} group={group} />)}
    {workout.cardio && <CardioSummaryCard cardio={workout.cardio} />}
    <button type="button" className="summary-start-button" onClick={start} disabled={session.status !== 'in_progress'}><Icon name="play" />Continuar treino</button>
    {session.status === 'completed' && <p className="summary-availability">Treino concluído.</p>}
  </main>;
}
