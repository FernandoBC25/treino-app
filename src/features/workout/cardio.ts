import type { CardioDraft, CardioRecord, WorkoutSession } from './types.ts';

export function getCardioDraft(session: WorkoutSession): CardioDraft {
  if (session.cardioDraft) return session.cardioDraft;
  const result = session.cardio.status === 'completed' ? session.cardio : null;
  const text = (value?: number) => value === undefined ? '' : String(value).replace('.', ',');
  return { minutes: text(result?.minutes), speedKmh: text(result?.speedKmh), inclinePercent: text(result?.inclinePercent) };
}

function decimal(value: string): number | null {
  if (!/^\d+(?:[.,]\d+)?$/.test(value.trim())) return null;
  const number = Number(value.trim().replace(',', '.'));
  return Number.isFinite(number) ? number : null;
}

export function collectCardioResult(session: WorkoutSession, completedAt: string): CardioRecord {
  const planned = session.prescription.cardio;
  if (!planned) throw new Error('Esta sessão não possui cardio planejado.');
  const draft = getCardioDraft(session);
  const minutes = decimal(draft.minutes);
  if (minutes === null || minutes <= 0) throw new Error('Informe um tempo realizado maior que zero.');
  const optional = (value: string, label: string) => {
    if (!value.trim()) return undefined;
    const number = decimal(value);
    if (number === null) throw new Error(`Informe ${label} com um número válido ou deixe o campo vazio.`);
    return number;
  };
  const speedKmh = optional(draft.speedKmh, 'a velocidade');
  const inclinePercent = optional(draft.inclinePercent, 'a inclinação');
  return { status: 'completed', activity: planned.activity, minutes, completedAt,
    ...(speedKmh === undefined ? {} : { speedKmh }), ...(inclinePercent === undefined ? {} : { inclinePercent }) };
}

