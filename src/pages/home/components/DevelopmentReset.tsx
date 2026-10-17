import { useState } from 'react';
import { useWorkout } from '../../../features/workout/hooks/useWorkout';

export function DevelopmentReset({ userId, routineId, date, onReset }: { userId: string; routineId: string; date: string; onReset: () => void }) {
  const { resetToday } = useWorkout(); const [busy, setBusy] = useState(false); const [message, setMessage] = useState('');
  return <details className="development-tools"><summary>Desenvolvimento</summary><button type="button" disabled={busy} onClick={async () => {
    setBusy(true); try { await resetToday(userId, routineId, date); onReset(); setMessage('Treino de hoje resetado.'); }
    catch { setMessage('Não foi possível resetar o treino.'); } finally { setBusy(false); }
  }}>Resetar treino de hoje</button><p role="status">{message}</p></details>;
}
