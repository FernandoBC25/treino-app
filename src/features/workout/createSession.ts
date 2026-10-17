import type { ExerciseSource, LocalDate, RoutineDay, WorkoutTemplate } from '../routine/types.ts';
import { getDayAvailability } from '../routine/availability.ts';
import type { WorkoutSession } from './types.ts';

export interface StartSessionInput<Source extends ExerciseSource = 'catalog'> {
  id: string;
  userId: string;
  routineId: string;
  day: RoutineDay;
  workout: WorkoutTemplate<Source>;
  scheduledDate: LocalDate;
  today: LocalDate;
  startedAt: string;
}

export function createSession<Source extends ExerciseSource = 'catalog'>(input: StartSessionInput<Source>): WorkoutSession<Source> {
  if (getDayAvailability(input.day, input.scheduledDate, input.today) !== 'available') {
    throw new Error('Este dia não permite iniciar treino.');
  }
  if (input.day.kind !== 'workout' || input.day.workoutTemplateId !== input.workout.id) {
    throw new Error('Treino não corresponde ao dia da rotina.');
  }
  if (input.workout.exercises.length === 0 || input.workout.exercises.some((item) => !Number.isInteger(item.sets) || item.sets < 1)) {
    throw new Error('Treino deve conter exercícios com séries válidas.');
  }
  const prescription = structuredClone(input.workout);
  return {
    id: input.id, userId: input.userId, routineId: input.routineId,
    routineDayId: input.day.id, scheduledDate: input.scheduledDate,
    prescription, status: 'in_progress', startedAt: input.startedAt,
    currentExerciseId: prescription.exercises[0].id,
    exercises: prescription.exercises.map((item, index) => ({
      prescriptionId: item.id, status: index === 0 ? 'in_progress' : 'pending', sets: [],
    })),
    cardio: { status: prescription.cardio ? 'pending' : 'not_applicable' }, review: null,
  };
}
