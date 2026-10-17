// Fixture legada do fluxo de catálogo; não alimenta Home/Resumo atuais.
import type { WorkoutSession } from '../../features/workout/types';
import { createSession } from '../../features/workout/createSession';
import { mockRoutine, mockWorkouts } from './routine';
import { mockUser } from './user';
import { addDays, todayInTimeZone, weekdayOf } from '../../utils/date';
import type { RoutineDay } from '../../features/routine/types';

function createCompletedExample(previousDate: string, day: RoutineDay): WorkoutSession[] {
  if (!day || day.kind === 'rest') return [];
  const workout = mockWorkouts.find((item) => item.id === day.workoutTemplateId);
  if (!workout) return [];
  const example = createSession({
    id: `history-${day.id}-${previousDate}`, userId: mockUser.id, routineId: mockRoutine.id,
    day, workout,
    scheduledDate: previousDate, today: previousDate, startedAt: `${previousDate}T12:00:00Z`,
  });

  return [{
    ...example, status: 'completed', completedAt: `${previousDate}T13:00:00Z`, currentExerciseId: null,
    exercises: example.prescription.exercises.map((item) => ({
      prescriptionId: item.id, status: 'completed',
      sets: Array.from({ length: item.sets }, (_, index) => ({
        setNumber: index + 1,
        repetitions: item.repetitionTarget.kind === 'fixed' ? item.repetitionTarget.repetitions : item.repetitionTarget.max,
        loadKg: item.exerciseId === 'bench-press' ? (index < 2 ? 40 : 42.5) : item.suggestedLoadKg ?? 10,
        completedAt: `${previousDate}T12:40:00Z`,
      })),
    })),
    cardio: workout.cardio
      ? { status: 'completed', activity: workout.cardio.activity, minutes: workout.cardio.targetMinutes, completedAt: `${previousDate}T12:55:00Z` }
      : { status: 'not_applicable' },
    review: { rating: 4, notes: 'Registro fictício para desenvolvimento.' },
  }];
}

function createMockHistory(): WorkoutSession[] {
  const today = todayInTimeZone(mockUser.timeZone);
  const dates = Array.from({ length: 7 }, (_, index) => addDays(today, -(index + 1)));
  return dates.flatMap((date) => {
    const day = mockRoutine.days.find((item) => item.weekday === weekdayOf(date));
    return day ? createCompletedExample(date, day) : [];
  });
}

export const mockHistory = createMockHistory();
