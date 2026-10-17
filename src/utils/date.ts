import type { LocalDate, Weekday } from '../features/routine/types.ts';

export function parseLocalDate(value: LocalDate): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Data deve ser YYYY-MM-DD.');
  const date = new Date(`${value}T12:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error('Data civil inválida.');
  }
  return date;
}

export function weekdayOf(value: LocalDate): Weekday {
  return parseLocalDate(value).getUTCDay() as Weekday;
}

export function addDays(value: LocalDate, amount: number): LocalDate {
  const date = parseLocalDate(value);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function formatWeekday(value: LocalDate): string {
  const name = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'UTC' }).format(parseLocalDate(value));
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function todayInTimeZone(timeZone: string, now = new Date()): LocalDate {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)!.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
