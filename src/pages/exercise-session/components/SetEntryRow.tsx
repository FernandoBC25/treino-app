import type { SetDraft, SetRecord } from '../../../features/workout/types';

export function SetEntryRow({ number, target, draft, previous, disabled, onChange }: {
  number: number; target: string; draft: SetDraft; previous?: SetRecord; disabled: boolean;
  onChange: (field: 'loadKg' | 'repetitions', value: string) => void;
}) {
  return <div className="set-entry-row" role="row">
    <div className="set-number" role="cell">{number}</div>
    <div className="set-target" role="cell">{target}</div>
    <div className="set-today" role="cell">
      <label><input type="text" inputMode="decimal" autoComplete="off" aria-label={`Carga da série ${number} em kg`} value={draft.loadKg} placeholder="—" disabled={disabled} onChange={(event) => onChange('loadKg', event.target.value)} /><span>kg</span></label>
      <label><input type="text" inputMode="numeric" autoComplete="off" aria-label={`Repetições da série ${number}`} value={draft.repetitions} placeholder="—" disabled={disabled} onChange={(event) => onChange('repetitions', event.target.value)} /><span>Rep</span></label>
    </div>
    <div className="set-last" role="cell">{previous ? <><span>{new Intl.NumberFormat('pt-BR').format(previous.loadKg)} kg</span><small>{previous.repetitions} Rep</small></> : <span>—</span>}</div>
  </div>;
}
