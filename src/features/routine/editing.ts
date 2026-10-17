import type { LocalDate, SequencedRoutine, Weekday, WorkoutTemplate } from './types.ts';
import { sequenceLabel } from './schedule.ts';

export const muscleGroupLabels = { chest: 'Peito', triceps: 'Tríceps', back: 'Costas', biceps: 'Bíceps', legs: 'Perna', shoulders: 'Ombro', other: 'Outro' } as const;

export function createRoutineDraft(userId: string, startDate: LocalDate, id: string): SequencedRoutine {
  return { id, userId, name: 'Minha rotina', schedule: 'sequence', startDate, sequence: [],
    days: Array.from({ length: 7 }, (_, weekday) => ({ id: id + '-day-' + weekday, weekday: weekday as Weekday, kind: 'rest' as const })) };
}

export function appendWorkout(routine: SequencedRoutine, id: string): SequencedRoutine {
  if (routine.sequence.some((item) => item.id === id)) return routine;
  const workout: WorkoutTemplate<'custom'> = { id, name: 'Novo treino ' + sequenceLabel(routine.sequence.length), muscleGroups: [], exercises: [], cardio: null };
  return { ...routine, sequence: [...routine.sequence, workout] };
}

export function moveWorkout(routine: SequencedRoutine, id: string, direction: -1 | 1): SequencedRoutine {
  const index = routine.sequence.findIndex((item) => item.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= routine.sequence.length) return routine;
  const sequence = [...routine.sequence];
  [sequence[index], sequence[target]] = [sequence[target], sequence[index]];
  return { ...routine, sequence };
}

export function removeWorkout(routine: SequencedRoutine, id: string): SequencedRoutine {
  return { ...routine, sequence: routine.sequence.filter((item) => item.id !== id) };
}

export function toggleRoutineDay(routine: SequencedRoutine, weekday: Weekday): SequencedRoutine {
  return { ...routine, days: routine.days.map((day) => day.weekday === weekday
    ? { id: day.id, weekday, kind: day.kind === 'rest' ? 'workout' as const : 'rest' as const } : day) };
}

