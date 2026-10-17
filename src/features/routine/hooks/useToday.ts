import { useAppClock } from '../../../app/clock/AppClock';

export function useToday(timeZone?: string) {
  const clock = useAppClock();
  return timeZone ? clock.today(timeZone) : null;
}
