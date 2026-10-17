import { useHomeData } from './useHomeData';
import { HomeHeader } from './components/HomeHeader';
import { RoutinePath } from './components/RoutinePath';
import { buildHomeTimeline, buildManagedTimeline } from '../../features/workout/routineIntegration';
import { useState } from 'react';
import { formatWeekday } from '../../utils/date';
import { getScheduledWorkoutForDate } from '../../features/routine/schedule';
import { Link } from 'react-router';
import { DevelopmentReset } from './components/DevelopmentReset';
import { DateSimulator } from './components/DateSimulator';
import './home.css';

export function Home() {
  const { data, sessions, error, saveError, today, start, resume, starting, startError, clearResetSessions } = useHomeData();
  const [expanded, setExpanded] = useState(false);
  if (error) return <main className="home"><p role="alert">{error}</p></main>;
  if (!data || !today) return <main className="home"><p role="status">Carregando seu treino…</p></main>;
  const scheduled = getScheduledWorkoutForDate(data.routine, today);
  const items = data.routine ? buildHomeTimeline(data.routine, sessions, today, expanded) : [];
  const current = items.find((item) => item.position === 'today');
  const nextWorkout = data.routine ? buildManagedTimeline(data.routine, sessions, today).find((item) => item.position === 'next') : undefined;
  return (
    <main className="home">
      <HomeHeader name={data.user.name} />
      {saveError && <p role="alert">{saveError}</p>}
      <section aria-labelledby="my-workout-heading">
        <div className="home-section-heading"><h1 id="my-workout-heading" className="home-section-title">Meu treino</h1><nav className="home-section-links" aria-label="Meus treinos"><Link className="home-manage-routine" to="/rotina">Minha Rotina</Link><Link className="home-manage-routine" to="/historico">Histórico</Link></nav></div>
        {scheduled.kind === 'noRoutine' || scheduled.kind === 'incompleteRoutine' ? <div className={`home-empty${scheduled.kind === 'noRoutine' ? ' home-empty-welcome' : ''}`}><h2>{scheduled.kind === 'noRoutine' ? 'Sua jornada começa aqui!' : 'Você ainda não configurou sua rotina'}</h2><p>Crie sua sequência de treinos e selecione os dias para começar.</p><Link to="/rotina">Criar minha rotina</Link></div>
          : <>{scheduled.kind === 'notStarted' && <p className="home-empty">Sua rotina começa em {data.routine?.startDate.split('-').reverse().join('/')}.</p>}<RoutinePath items={items} expanded={expanded} onToggle={() => setExpanded((value) => !value)} onStart={() => { void (current?.executionStarted && current.sessionId ? resume(current.sessionId) : start()); }} starting={starting} /></>}
        {startError && <p role="alert">{startError}</p>}
        {nextWorkout?.workout && <p className="home-next-workout">Próximo treino: {nextWorkout.label} · {nextWorkout.workout.name} · {formatWeekday(nextWorkout.date)} ({nextWorkout.date.slice(5).split('-').reverse().join('/')})</p>}
      </section>
      {import.meta.env.DEV && <DateSimulator timeZone={data.user.timeZone} />}
      {import.meta.env.DEV && data.routine && <DevelopmentReset userId={data.user.id} routineId={data.routine.id} date={today} onReset={clearResetSessions} />}
    </main>
  );
}
