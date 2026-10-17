import { createSession } from '../createSession.ts';
import type { StartSessionInput } from '../createSession.ts';
import type { CardioDraft, CardioRecord, SetRecord, WorkoutReview, WorkoutSession, WorkoutState } from '../types.ts';
import { getCardioDraft } from '../cardio.ts';
import { finalizeReview, getReviewDraft, REVIEW_NOTE_LIMIT } from '../review.ts';
import { selectCanFinish, selectCurrentSession } from './selectors.ts';
import { collectExerciseSets, getSetDraft, nextExerciseStep, parseLoad, parseRepetitions } from '../execution.ts';

export const initialWorkoutState: WorkoutState = { currentSessionId: null, sessions: [] };

export type WorkoutAction =
  | { type: 'reset-date'; userId: string; routineId: string; date: string }
  | { type: 'restore-session'; session: WorkoutSession }
  | { type: 'resume-session'; session: WorkoutSession }
  | { type: 'start'; input: StartSessionInput }
  | { type: 'record-set'; prescriptionId: string; set: SetRecord }
  | { type: 'update-set-draft'; prescriptionId: string; setNumber: number; field: 'loadKg' | 'repetitions'; value: string; recordedAt: string }
  | { type: 'complete-exercise'; prescriptionId: string; completedAt: string }
  | { type: 'select-exercise'; prescriptionId: string }
  | { type: 'record-cardio'; cardio: CardioRecord }
  | { type: 'update-cardio-draft'; field: keyof CardioDraft; value: string }
  | { type: 'review'; review: WorkoutReview }
  | { type: 'update-review-draft'; rating?: WorkoutReview['rating']; notes?: string }
  | { type: 'finalize-review'; review: WorkoutReview | null; completedAt: string }
  | { type: 'finish'; completedAt: string };

export function workoutReducer(state: WorkoutState, action: WorkoutAction): WorkoutState {
  if (action.type === 'reset-date') {
    const sessions = state.sessions.filter((item) => !(item.userId === action.userId && item.routineId === action.routineId && item.scheduledDate === action.date));
    return { sessions, currentSessionId: sessions.some((item) => item.id === state.currentSessionId) ? state.currentSessionId : null };
  }
  if (action.type === 'restore-session' || action.type === 'resume-session') {
    const current = selectCurrentSession(state);
    if (action.session.status !== 'in_progress' || (action.type === 'restore-session' && current?.status === 'in_progress'
      && current.id !== action.session.id && current.scheduledDate === action.session.scheduledDate)) return state;
    return {
      currentSessionId: action.session.id,
      sessions: [...state.sessions.filter((item) => item.id !== action.session.id), structuredClone(action.session)],
    };
  }
  if (action.type === 'start') {
    if (selectCurrentSession(state)?.status === 'in_progress') return state;
    if (state.sessions.some((item) => item.id === action.input.id
      || (item.routineId === action.input.routineId && item.routineDayId === action.input.day.id
        && item.scheduledDate === action.input.scheduledDate))) return state;
    const session = createSession(action.input);
    return { currentSessionId: session.id, sessions: [...state.sessions, session] };
  }
  const current = selectCurrentSession(state);
  if (!current || current.status !== 'in_progress') return state;
  let next = current;
  switch (action.type) {
    case 'update-set-draft': {
      const prescription = current.prescription.exercises.find((item) => item.id === action.prescriptionId);
      if (!prescription || !Number.isInteger(action.setNumber) || action.setNumber < 1 || action.setNumber > prescription.sets) return state;
      const draft = { ...getSetDraft(current, action.prescriptionId, action.setNumber), [action.field]: action.value };
      const loadKg = parseLoad(draft.loadKg);
      const repetitions = parseRepetitions(draft.repetitions);
      next = { ...current, exercises: current.exercises.map((item) => {
        if (item.prescriptionId !== action.prescriptionId) return item;
        const sets = item.sets.filter((record) => record.setNumber !== action.setNumber);
        if (loadKg !== null && repetitions !== null) sets.push({ setNumber: action.setNumber, loadKg, repetitions, completedAt: action.recordedAt });
        return {
          ...item, status: 'in_progress', sets: sets.sort((a, b) => a.setNumber - b.setNumber),
          drafts: [...(item.drafts ?? []).filter((record) => record.setNumber !== action.setNumber), draft],
        };
      }) };
      break;
    }
    case 'complete-exercise': {
      let sets;
      try { sets = collectExerciseSets(current, action.prescriptionId, action.completedAt); }
      catch { return state; }
      const step = nextExerciseStep(current, action.prescriptionId);
      next = {
        ...current, currentExerciseId: step.kind === 'exercise' ? step.exerciseId : null,
        exercises: current.exercises.map((item) => item.prescriptionId === action.prescriptionId
          ? { ...item, status: 'completed', sets }
          : step.kind === 'exercise' && item.prescriptionId === step.exerciseId && item.status === 'pending'
            ? { ...item, status: 'in_progress' } : item),
      };
      break;
    }
    case 'select-exercise': {
      if (!current.exercises.some((item) => item.prescriptionId === action.prescriptionId)) return state;
      next = { ...current, currentExerciseId: action.prescriptionId, executionStarted: true };
      break;
    }
    case 'record-set': {
      const prescription = current.prescription.exercises.find((item) => item.id === action.prescriptionId);
      const record = action.set;
      if (!prescription || !Number.isInteger(record.setNumber) || record.setNumber < 1 || record.setNumber > prescription.sets
        || !Number.isInteger(record.repetitions) || record.repetitions < 0
        || !Number.isFinite(record.loadKg) || record.loadKg < 0) return state;
      next = { ...current, exercises: current.exercises.map((item) => {
        if (item.prescriptionId !== action.prescriptionId) return item;
        const sets = [...item.sets.filter((set) => set.setNumber !== record.setNumber), { ...record }]
          .sort((a, b) => a.setNumber - b.setNumber);
        return { ...item, sets, status: 'in_progress', drafts: (item.drafts ?? []).filter((draft) => draft.setNumber !== record.setNumber) };
      }) };
      break;
    }
    case 'update-cardio-draft': {
      if (!current.prescription.cardio) return state;
      next = { ...current, cardioDraft: { ...getCardioDraft(current), [action.field]: action.value }, cardio: { status: 'pending' } };
      break;
    }
    case 'record-cardio': {
      if (!current.prescription.cardio || action.cardio.status === 'not_applicable') return state;
      if (action.cardio.status === 'completed' && (!Number.isFinite(action.cardio.minutes) || action.cardio.minutes <= 0)) return state;
      if (action.cardio.status === 'completed' && [action.cardio.speedKmh, action.cardio.inclinePercent]
        .some((value) => value !== undefined && (!Number.isFinite(value) || value < 0))) return state;
      next = { ...current, cardio: action.cardio.status === 'completed'
        ? { ...action.cardio, activity: current.prescription.cardio.activity }
        : { status: action.cardio.status },
        currentExerciseId: current.exercises.every((item) => item.status === 'completed') ? null : current.currentExerciseId };
      break;
    }
    case 'update-review-draft': {
      if (action.rating !== undefined && ![1, 2, 3, 4, 5].includes(action.rating)) return state;
      next = { ...current, reviewDraft: { ...getReviewDraft(current),
        ...(action.rating === undefined ? {} : { rating: action.rating }),
        ...(action.notes === undefined ? {} : { notes: action.notes.slice(0, REVIEW_NOTE_LIMIT) }) } };
      break;
    }
    case 'finalize-review': {
      try { next = finalizeReview(current, action.review, action.completedAt); }
      catch { return state; }
      break;
    }
    case 'review': {
      if (![1, 2, 3, 4, 5].includes(action.review.rating)) return state;
      next = { ...current, review: { ...action.review } };
      break;
    }
    case 'finish': {
      if (!selectCanFinish(current)) return state;
      try { next = finalizeReview(current, current.review, action.completedAt); }
      catch { return state; }
      break;
    }
  }
  return { ...state, sessions: state.sessions.map((item) => item.id === next.id ? next : item) };
}
