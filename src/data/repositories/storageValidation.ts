import type { SequencedRoutine } from '../../features/routine/types.ts';
import type { WorkoutSession } from '../../features/workout/types.ts';
import { validateSequencedRoutine } from '../../features/routine/validation.ts';
import { parseLocalDate } from '../../utils/date.ts';

function ensure(condition: unknown): asserts condition { if (!condition) throw new Error('Dados incompatíveis.'); }
function obj(value: unknown): Record<string, unknown> { ensure(value && typeof value === 'object' && !Array.isArray(value)); return value as Record<string, unknown>; }
function text(value: unknown): asserts value is string { ensure(typeof value === 'string'); }
function id(value: unknown): asserts value is string { text(value); ensure(value.trim().length > 0); }
function number(value: unknown) { ensure(typeof value === 'number' && Number.isFinite(value) && value >= 0); }
function integer(value: unknown, min = 0) { number(value); ensure(Number.isSafeInteger(value) && (value as number) >= min); }
function array(value: unknown): unknown[] { ensure(Array.isArray(value)); return value; }
function timestamp(value: unknown) { text(value); ensure(Number.isFinite(Date.parse(value))); }
function optionalText(value: unknown) { if (value !== undefined) text(value); }
function review(value: unknown) {
  if (value === null) return;
  const item = obj(value); integer(item.rating, 1); ensure((item.rating as number) <= 5); optionalText(item.notes);
  if (item.signals !== undefined) ensure(array(item.signals).every((signal) => ['pain', 'weakness', 'discomfort'].includes(signal as string)));
}
function unique(items: unknown[], key: string) { ensure(new Set(items.map((item) => obj(item)[key])).size === items.length); }
function prescription(value: unknown) {
  const item = obj(value); id(item.id); id(item.name); array(item.muscleGroups).forEach(id);
  const exercises = array(item.exercises); ensure(exercises.length > 0); unique(exercises, 'id');
  for (const value of exercises) {
    const exercise = obj(value); id(exercise.id); integer(exercise.sets, 1);
    if ('exerciseId' in exercise) id(exercise.exerciseId);
    else { id(exercise.name); ensure(['chest', 'triceps', 'back', 'biceps', 'legs', 'shoulders', 'other'].includes(exercise.muscleGroup as string)); }
    optionalText(exercise.notes);
    const target = obj(exercise.repetitionTarget);
    if (target.kind === 'fixed') integer(target.repetitions, 1);
    else { ensure(target.kind === 'range'); integer(target.min, 1); integer(target.max, 1); ensure((target.min as number) <= (target.max as number)); }
  }
  if (item.cardio !== null) { const cardio = obj(item.cardio); id(cardio.activity); number(cardio.targetMinutes); ensure((cardio.targetMinutes as number) > 0); }
}

export function validateStoredRoutines(value: unknown): asserts value is SequencedRoutine[] {
  const routines = array(value); unique(routines, 'userId');
  for (const value of routines) {
    validateSequencedRoutine(value as SequencedRoutine);
    const routine = value as SequencedRoutine;
    if (routine.recordedDays !== undefined) {
      const observed = array(routine.recordedDays); const dates = new Set<string>();
      for (const value of observed) {
        const day = obj(value); text(day.date); parseLocalDate(day.date); id(day.routineId);
        ensure(['real', 'simulation'].includes(day.mode as string));
        const key = `${day.mode}:${day.date}`; ensure(!dates.has(key)); dates.add(key);
        ensure(day.kind === 'rest' || day.kind === 'workout');
        if (day.kind === 'workout') { id(day.workoutId); id(day.name); id(day.sequenceLabel); }
      }
    }
    for (const workout of routine.sequence) for (const exercise of workout.exercises) optionalText(exercise.notes);
  }
}

export function validateStoredSessions(value: unknown): asserts value is WorkoutSession[] {
  const sessions = array(value); unique(sessions, 'id');
  const occurrences = new Set<string>();
  for (const value of sessions) {
    const session = obj(value);
    for (const key of ['id', 'userId', 'routineId', 'routineDayId']) id(session[key]);
    text(session.scheduledDate); parseLocalDate(session.scheduledDate);
    const occurrence = JSON.stringify([session.userId, session.routineId, session.scheduledDate]);
    ensure(!occurrences.has(occurrence)); occurrences.add(occurrence);
    ensure(['in_progress', 'completed'].includes(session.status as string)); timestamp(session.startedAt);
    if (session.executionStarted !== undefined) ensure(typeof session.executionStarted === 'boolean');
    if (session.sequenceLabel !== undefined) id(session.sequenceLabel);
    if (session.completedAt !== undefined) timestamp(session.completedAt);
    if (session.status === 'completed') timestamp(session.completedAt);
    prescription(session.prescription);
    const prescribed = array(obj(session.prescription).exercises).map(obj);
    const executions = array(session.exercises); unique(executions, 'prescriptionId');
    ensure(executions.length === prescribed.length);
    ensure(session.currentExerciseId === null || prescribed.some((exercise) => exercise.id === session.currentExerciseId));
    for (const value of executions) {
      const execution = obj(value); const plan = prescribed.find((item) => item.id === execution.prescriptionId); ensure(plan);
      ensure(['pending', 'in_progress', 'completed'].includes(execution.status as string));
      const sets = array(execution.sets); unique(sets, 'setNumber');
      for (const value of sets) {
        const set = obj(value); integer(set.setNumber, 1); ensure((set.setNumber as number) <= (plan.sets as number));
        integer(set.repetitions); number(set.loadKg); timestamp(set.completedAt);
      }
      if (execution.drafts !== undefined) {
        const drafts = array(execution.drafts); unique(drafts, 'setNumber');
        for (const value of drafts) { const draft = obj(value); integer(draft.setNumber, 1); ensure((draft.setNumber as number) <= (plan.sets as number)); text(draft.loadKg); text(draft.repetitions); }
      }
    }
    const cardio = obj(session.cardio); ensure(['not_applicable', 'pending', 'skipped', 'completed'].includes(cardio.status as string));
    if (cardio.status === 'completed') { id(cardio.activity); number(cardio.minutes); ensure((cardio.minutes as number) > 0); timestamp(cardio.completedAt); for (const key of ['speedKmh', 'inclinePercent']) if (cardio[key] !== undefined) number(cardio[key]); }
    if (session.cardioDraft !== undefined) { const draft = obj(session.cardioDraft); for (const key of ['minutes', 'speedKmh', 'inclinePercent']) text(draft[key]); }
    review(session.review);
    if (session.reviewDraft !== undefined) { const draft = obj(session.reviewDraft); text(draft.notes); if (draft.rating !== null) review(draft); }
    if (session.reviewDecision !== undefined) ensure(['submitted', 'skipped'].includes(session.reviewDecision as string));
  }
}
