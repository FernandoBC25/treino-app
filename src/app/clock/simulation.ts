import { parseLocalDate, todayInTimeZone } from '../../utils/date.ts';

/** Meio-dia civil no fuso do usuário; não altera o relógio do dispositivo. */
export function simulatedInstant(date: string, timeZone: string): Date {
  const target = parseLocalDate(date).getTime();
  let instant = target;
  for (let attempt = 0; attempt < 3; attempt++) {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(instant));
    const part = (name: string) => Number(parts.find((item) => item.type === name)!.value);
    const represented = Date.UTC(part('year'), part('month') - 1, part('day'), part('hour'), part('minute'), part('second'));
    instant += target - represented;
  }
  const result = new Date(instant);
  if (todayInTimeZone(timeZone, result) !== date) throw new Error('Data indisponível nesse fuso.');
  return result;
}
export interface Simulation { active: boolean; date: string }
export function changeSimulation(current: Simulation, next: Simulation, locked: boolean): Simulation {
  parseLocalDate(next.date);
  if (locked && (current.active !== next.active || current.date !== next.date)) {
    throw new Error('Aguarde a criação da sessão antes de mudar a data ou o modo.');
  }
  return { ...next };
}
