import { useState } from 'react';
import { useAppClock } from '../../../app/clock/AppClock';
import { addDays, todayInTimeZone } from '../../../utils/date';

export function DateSimulator({ timeZone }: { timeZone: string }) {
  const clock = useAppClock();
  const [error, setError] = useState('');
  if (!import.meta.env.DEV || !clock.simulation || !clock.change) return null;
  const simulation = clock.simulation;
  function change(date: string, active = simulation.active) {
    try { clock.change?.({ date, active }); setError(''); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível alterar a data.'); }
  }
  return <section className="date-simulator" aria-label="Ferramentas de simulação">
    {simulation.active && <p className="simulation-indicator" role="status">Simulação ativa · {simulation.date.split('-').reverse().join('/')} · sessões de teste isoladas</p>}
    <details className="development-tools">
      <summary>Simulador de datas (desenvolvimento)</summary>
      <p>Data da aplicação: {clock.today(timeZone).split('-').reverse().join('/')}. O relógio do dispositivo não é alterado.</p>
      <fieldset disabled={clock.locked}>
        <legend>Controle da data de teste</legend>
        <label><input type="checkbox" checked={simulation.active} onChange={(event) => change(simulation.date, event.target.checked)} /> Ativar simulação</label>
        <label htmlFor="simulation-date">Data simulada</label>
        <input id="simulation-date" type="date" value={simulation.date} onInput={(event) => change(event.currentTarget.value)} />
        <div className="simulation-actions">
          <button type="button" onClick={() => change(addDays(simulation.date, -1), true)}>Dia anterior</button>
          <button type="button" onClick={() => change(addDays(simulation.date, 1), true)}>Próximo dia</button>
          <button type="button" onClick={() => change(todayInTimeZone(timeZone), false)}>Voltar para hoje</button>
        </div>
      </fieldset>
      {clock.locked && <p role="status">Aguarde a criação da sessão antes de mudar a data ou o modo.</p>}
      {error && <p role="alert">{error}</p>}
      <p>Você pode mudar a data com treinos pendentes. Volte à data original para retomá-los. A seleção e as sessões de teste ficam salvas neste navegador, separadas das sessões reais.</p>
    </details>
  </section>;
}
