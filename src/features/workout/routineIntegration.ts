import type { ExerciseSource, LocalDate, RoutineDay, SequencedRoutine, User, WorkoutTemplate } from '../routine/types.ts';
import type { WorkoutSession } from './types.ts';
import { getScheduledWorkoutForDate } from '../routine/schedule.ts';
import { createSession } from './createSession.ts';
import { addDays, todayInTimeZone, weekdayOf } from '../../utils/date.ts';
import { hasExecutionStarted } from './sessionProgress.ts';

export interface ManagedTimelineItem {
  date: LocalDate; day: RoutineDay<'sequence'>; position: 'previous' | 'today' | 'next';
  status: 'completed' | 'partial' | 'missed' | 'current' | 'locked' | 'rest';
  workout: WorkoutTemplate<ExerciseSource> | null; canStart: boolean; label: string; sessionId?: string; executionStarted?: boolean;
}

export function sessionForDate(sessions: WorkoutSession[], routine: SequencedRoutine, date: LocalDate) {
  return sessions.find((session) => session.userId === routine.userId && session.routineId === routine.id && session.scheduledDate === date && session.status === 'completed')
    ?? sessions.find((session) => session.userId === routine.userId && session.routineId === routine.id && session.scheduledDate === date);
}

function calendarItem(routine: SequencedRoutine, sessions: WorkoutSession[], date: LocalDate, position: ManagedTimelineItem['position']): ManagedTimelineItem[] {
  const scheduled = getScheduledWorkoutForDate(routine, date);
  if (scheduled.kind !== 'workout' && scheduled.kind !== 'restDay') return [];
  const session = position !== 'next' ? sessionForDate(sessions, routine, date) : undefined;
  const day = routine.days.find((item) => item.weekday === weekdayOf(date))!;
  const completed = session?.status === 'completed';
  const performed = session ? hasExecutionStarted(session) : false;
  const status = completed ? 'completed' : scheduled.kind === 'restDay' ? 'rest' : position === 'next' ? 'locked' : position === 'today' ? 'current' : performed ? 'partial' : 'missed';
  const workout = session?.prescription ?? (scheduled.kind === 'workout' ? scheduled.workout : null);
  return [{ date, day, position, status, workout, label: scheduled.kind === 'workout' ? scheduled.sequenceLabel : '',
    sessionId: session?.id, executionStarted: session ? hasExecutionStarted(session) : false,
    canStart: position === 'today' && scheduled.kind === 'workout' && !completed && Boolean(workout?.exercises.length) }];
}

/** Janela da Home: ontem/hoje/amanhã ou ontem/hoje e os próximos três dias. */
export function buildHomeTimeline(routine: SequencedRoutine, sessions: WorkoutSession[], today: LocalDate, expanded: boolean): ManagedTimelineItem[] {
  return Array.from({ length: expanded ? 5 : 3 }, (_, index) => {
    const offset = index - 1;
    return calendarItem(routine, sessions, addDays(today, offset), offset < 0 ? 'previous' : offset === 0 ? 'today' : 'next');
  }).flat();
}

/** Prévia visual compacta: hoje e três datas consecutivas, sem pular descansos. */
export function buildCalendarPreview(routine: SequencedRoutine, sessions: WorkoutSession[], today: LocalDate): ManagedTimelineItem[] {
  return Array.from({ length: 4 }, (_, offset) => calendarItem(routine, sessions, addDays(today, offset), offset === 0 ? 'today' : 'next')).flat();
}

export function buildManagedTimeline(routine: SequencedRoutine, sessions: WorkoutSession[], today: LocalDate): ManagedTimelineItem[] {
  const base = today < routine.startDate ? addDays(routine.startDate, -1) : today;
  let nextDate: LocalDate | null = null;
  for (let offset = 1; offset <= 7; offset++) {
    const date = addDays(base, offset);
    if (getScheduledWorkoutForDate(routine, date).kind === 'workout') { nextDate = date; break; }
  }
  return [{ date: addDays(today, -1), position: 'previous' as const }, { date: today, position: 'today' as const }, { date: nextDate, position: 'next' as const }]
    .flatMap(({ date, position }): ManagedTimelineItem[] => {
      if (!date) return [];
      return calendarItem(routine, sessions, date, position);
    });
}

export function prepareRoutineStart(user: User, routine: SequencedRoutine | null, sessions: WorkoutSession[], id: string, now = new Date(), _allowPendingOtherDates = false): WorkoutSession {
  const today = todayInTimeZone(user.timeZone, now);
  if (!routine || routine.userId !== user.id) throw new Error('Configure sua rotina antes de iniciar.');
  const matching = sessionForDate(sessions, routine, today);
  if (matching?.status === 'completed') throw new Error('O treino de hoje já foi concluído.');
  const scheduled = getScheduledWorkoutForDate(routine, today);
  if (scheduled.kind !== 'workout') throw new Error('Não há treino disponível para iniciar hoje.');
  const active = sessions.find((item) => item.userId === user.id && item.status === 'in_progress'
    && item.scheduledDate === today);
  if (active && active.id !== matching?.id) throw new Error('Já existe outro treino em andamento.');
  if (matching) return structuredClone(matching);
  // Adaptador apenas na fronteira de createSession; não vincula o calendário persistido a templates.
  const session = createSession<'custom'>({ id, userId: user.id, routineId: routine.id,
    day: { id: scheduled.routineDayId, weekday: weekdayOf(today), kind: 'workout', workoutTemplateId: scheduled.workout.id },
    workout: scheduled.workout, scheduledDate: today, today, startedAt: now.toISOString() });
  return { ...session, sequenceLabel: scheduled.sequenceLabel };
}
