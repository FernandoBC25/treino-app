import type { LocalDate, SequencedRoutine, WorkoutTemplate } from './types.ts';
import { parseLocalDate, weekdayOf } from '../../utils/date.ts';
import { validateSequencedRoutine } from './validation.ts';

export type ScheduledWorkout =
  | { kind: 'noRoutine'; date: LocalDate }
  | { kind: 'incompleteRoutine'; date: LocalDate; routineId: string }
  | { kind: 'notStarted'; date: LocalDate; routineId: string; startDate: LocalDate }
  | { kind: 'restDay'; date: LocalDate; routineId: string; routineDayId: string }
  | { kind: 'workout'; date: LocalDate; routineId: string; routineDayId: string;
      sequenceIndex: number; sequenceLabel: string; workout: WorkoutTemplate<'custom'> };

export type ScheduleStrategy = (routine: SequencedRoutine, date: LocalDate) => ScheduledWorkout;

/** Letras apenas para apresentação: A…Z, AA…AZ, BA…; não limitam a sequência. */
export function sequenceLabel(index: number): string {
  if (!Number.isSafeInteger(index) || index < 0) throw new Error('Posição inválida.');
  let value = index + 1;
  let label = '';
  while (value > 0) {
    value--;
    label = String.fromCharCode(65 + value % 26) + label;
    value = Math.floor(value / 26);
  }
  return label;
}

/** Conta dias ativos ANTES da consulta, sem depender de sessões ou horário local. */
export const calendarScheduleStrategy: ScheduleStrategy = (routine, date) => {
  if (!routine.sequence.length || !routine.days.some((day) => day.kind === 'workout')) return { kind: 'incompleteRoutine', date, routineId: routine.id };
  const start = parseLocalDate(routine.startDate);
  const target = parseLocalDate(date);
  if (date < routine.startDate) return { kind: 'notStarted', date, routineId: routine.id, startDate: routine.startDate };
  const day = routine.days.find((item) => item.weekday === weekdayOf(date))!;
  if (day.kind === 'rest') return { kind: 'restDay', date, routineId: routine.id, routineDayId: day.id };
  const elapsed = Math.round((target.getTime() - start.getTime()) / 86_400_000);
  const active = new Set<number>(routine.days.filter((item) => item.kind === 'workout').map((item) => item.weekday));
  let count = Math.floor(elapsed / 7) * active.size;
  for (let offset = 0; offset < elapsed % 7; offset++) {
    if (active.has((start.getUTCDay() + offset) % 7)) count++;
  }
  const sequenceIndex = count % routine.sequence.length;
  return { kind: 'workout', date, routineId: routine.id, routineDayId: day.id, sequenceIndex,
    sequenceLabel: sequenceLabel(sequenceIndex), workout: structuredClone(routine.sequence[sequenceIndex]) };
};

/** Ponto único de acesso; estratégia substituível sem alterar persistência ou futuros consumidores. */
export function getScheduledWorkoutForDate(routine: SequencedRoutine | null, date: LocalDate,
  strategy: ScheduleStrategy = calendarScheduleStrategy): ScheduledWorkout {
  parseLocalDate(date);
  if (!routine) return { kind: 'noRoutine', date };
  validateSequencedRoutine(routine);
  if (!routine.sequence.length || !routine.days.some((day) => day.kind === 'workout')) return { kind: 'incompleteRoutine', date, routineId: routine.id };
  return strategy(routine, date);
}

