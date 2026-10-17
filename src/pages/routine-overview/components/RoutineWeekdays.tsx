import type { RoutineDay, Weekday } from '../../../features/routine/types';

const weekdays: { value: Weekday; label: string; name: string }[] = [
  { value: 1, label: 'SEG', name: 'Segunda-feira' }, { value: 2, label: 'TER', name: 'Terça-feira' },
  { value: 3, label: 'QUA', name: 'Quarta-feira' }, { value: 4, label: 'QUI', name: 'Quinta-feira' },
  { value: 5, label: 'SEX', name: 'Sexta-feira' }, { value: 6, label: 'SÁB', name: 'Sábado' }, { value: 0, label: 'DOM', name: 'Domingo' },
];
export function RoutineWeekdays({ days, disabled, onToggle }: { days: RoutineDay<'sequence'>[]; disabled: boolean; onToggle: (weekday: Weekday) => void }) {
  return <div className="routine-weekdays" role="group" aria-label="Dias de treino">
    {weekdays.map((day) => {
      const active = days.find((item) => item.weekday === day.value)?.kind === 'workout';
      return <button type="button" key={day.value} aria-label={day.name} aria-pressed={active} disabled={disabled}
        className={active ? 'active' : ''} onClick={() => onToggle(day.value)}><span>{day.label}</span><span className="routine-day-state" aria-hidden="true">{active ? '✓' : '−'}</span></button>;
    })}
  </div>;
}

