import { Link, useNavigate } from 'react-router';
import { routePaths } from '../../app/routePaths';
import { Icon } from '../../components/ui/Icon';
import { useRoutineOverview } from '../../features/routine/RoutineDraftProvider';
import { RoutineWorkoutCard } from './components/RoutineWorkoutCard';
import { RoutineWeekdays } from './components/RoutineWeekdays';
import { RoutineSchedulePreview } from './components/RoutineSchedulePreview';
import './routine.css';

export function RoutineOverview() {
  const navigate = useNavigate();
  const model = useRoutineOverview();
  return <main className="routine-page">
    <header className="routine-overview-header"><Link to={routePaths.home} aria-label="Voltar para Home"><Icon name="back" /></Link><div><h1>Minha rotina</h1><p>Configure sua sequência de treinos<br />e os dias da semana</p></div></header>
    <div className="routine-segments" aria-label="Visualização da rotina"><span aria-current="page">Visão geral</span><button type="button" disabled>Editar</button></div>
    {model.loading ? <p role="status">Carregando sua rotina…</p> : <>
      <section aria-labelledby="routine-sequence-heading"><div className="routine-section-heading"><Icon name="settings" /><div><h2 id="routine-sequence-heading">Sequência de treinos <Icon name="info" /></h2><p>Os treinos serão executados nessa ordem, repetindo após o último.</p></div></div>
        {model.routine?.sequence.length ? <ol className="routine-workouts">{model.routine.sequence.map((workout, index) => <RoutineWorkoutCard
          key={workout.id} workout={workout} index={index} total={model.routine!.sequence.length} disabled={model.saving}
          onMove={(direction) => model.move(workout.id, direction)} onRemove={() => model.remove(workout.id)} onPending={() => navigate('/rotina/treinos/' + encodeURIComponent(workout.id))} />)}</ol>
          : <p className="routine-empty">Você ainda não tem uma rotina configurada.</p>}
        <button type="button" className="routine-add" disabled={model.saving} onClick={model.add}>＋ {model.routine?.sequence.length ? 'Adicionar treino à sequência' : 'Criar minha rotina'}</button>
      </section>
      {model.routine && <section className="routine-days-section" aria-labelledby="routine-days-heading"><div className="routine-section-heading"><Icon name="settings" /><div><h2 id="routine-days-heading">Dias da semana <Icon name="info" /></h2><p>Defina em quais dias você pretende treinar.<br />Nos dias desativados, o app mostrará descanso.</p></div></div><RoutineWeekdays days={model.routine.days} disabled={model.saving} onToggle={model.toggle} /></section>}
      {model.routine && !model.routine.days.some((day) => day.kind === 'workout') && <p className="routine-incomplete" role="status">Configuração incompleta. Selecione pelo menos um dia de treino.</p>}
      <RoutineSchedulePreview entries={model.preview} />
      {model.error && <p className="routine-error" role="alert">{model.error}</p>}
      {model.message && <p className="routine-message" role="status">{model.message}</p>}
      <button type="button" className="routine-save" disabled={model.saving} onClick={() => { void model.save(); }}>{model.saving ? 'Salvando…' : 'Salvar rotina'}</button>
    </>}
  </main>;
}

