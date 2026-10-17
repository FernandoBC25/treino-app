export function NumberStepper({ label, value, min = 1, max, onChange }: {
  label: string; value: string; min?: number; max: number; onChange: (value: string) => void;
}) {
  const number = Number(value);
  function step(direction: -1 | 1) {
    const current = Number.isFinite(number) && value !== '' ? Math.trunc(number) : min;
    onChange(String(Math.max(min, Math.min(max, current + direction))));
  }
  return <div className="number-stepper">
    <button type="button" aria-label={'Diminuir ' + label.toLowerCase()} disabled={value !== '' && number <= min} onClick={() => step(-1)}>−</button>
    <input type="number" inputMode="numeric" step="1" min={min} max={max} aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} />
    <button type="button" aria-label={'Aumentar ' + label.toLowerCase()} disabled={number >= max} onClick={() => step(1)}>＋</button>
  </div>;
}
