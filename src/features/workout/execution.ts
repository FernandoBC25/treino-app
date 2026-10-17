import type { SetDraft, SetRecord, WorkoutSession } from './types.ts';
import { postExercisesStep } from './flow.ts';

export function parseLoad(value: string): number | null {
  if (!/^\d+(?:[.,]\d+)?$/.test(value.trim())) return null;
  const number = Number(value.trim().replace(',', '.'));
  return Number.isFinite(number) ? number : null;
}

export function parseRepetitions(value: string): number | null {
  if (!/^\d+$/.test(value.trim())) return null;
  const number = Number(value.trim());
  return Number.isSafeInteger(number) ? number : null;
}

export function getSetDraft(session: WorkoutSession, prescriptionId: string, setNumber: number): SetDraft {
  const exercise = session.exercises.find((item) => item.prescriptionId === prescriptionId);
  const draft = exercise?.drafts?.find((item) => item.setNumber === setNumber);
  if (draft) return draft;
  const record = exercise?.sets.find((item) => item.setNumber === setNumber);
  return { setNumber, loadKg: record ? String(record.loadKg).replace('.', ',') : '', repetitions: record ? String(record.repetitions) : '' };
}

/** Vazio em ambos os campos significa série não realizada. */
export function collectExerciseSets(session: WorkoutSession, prescriptionId: string, completedAt: string): SetRecord[] {
  const prescription = session.prescription.exercises.find((item) => item.id === prescriptionId);
  if (!prescription) throw new Error('Exercício não encontrado na sessão.');
  const records: SetRecord[] = [];
  for (let number = 1; number <= prescription.sets; number++) {
    const draft = getSetDraft(session, prescriptionId, number);
    if (!draft.loadKg.trim() && !draft.repetitions.trim()) continue;
    const loadKg = parseLoad(draft.loadKg);
    const repetitions = parseRepetitions(draft.repetitions);
    if (loadKg === null || repetitions === null) throw new Error(`Série ${number}: preencha kg e Rep com valores válidos ou deixe os dois vazios.`);
    records.push({ setNumber: number, loadKg, repetitions, completedAt });
  }
  return records;
}

export function nextExerciseStep(session: WorkoutSession, prescriptionId: string) {
  const index = session.prescription.exercises.findIndex((item) => item.id === prescriptionId);
  if (index < 0) throw new Error('Exercício não encontrado na sessão.');
  const next = session.prescription.exercises[index + 1];
  return next ? { kind: 'exercise' as const, exerciseId: next.id }
    : { kind: postExercisesStep(session) };
}

export function selectLastExerciseHistory(sessions: WorkoutSession[], current: WorkoutSession, exerciseId: string) {
  const records = sessions
    .filter((session) => session.userId === current.userId && session.id !== current.id && session.startedAt < current.startedAt)
    .flatMap((session) => session.prescription.exercises
      .filter((item) => 'exerciseId' in item ? item.exerciseId === exerciseId : item.id === exerciseId)
      .flatMap((prescription) => {
        const execution = session.exercises.find((item) => item.prescriptionId === prescription.id);
        return execution?.sets.length ? [{ date: session.scheduledDate, startedAt: session.startedAt, sets: execution.sets }] : [];
      }))
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  return records[0] ?? null;
}
