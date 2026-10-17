import { REVIEW_NOTE_LIMIT } from '../../../features/workout/review';

export function ReviewComment({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <div className="review-comment"><label htmlFor="review-notes">Quer deixar alguma observação?</label>
    <div><textarea id="review-notes" maxLength={REVIEW_NOTE_LIMIT} placeholder="Escreva aqui sua observação (opcional)…" value={value}
      onChange={(event) => onChange(event.target.value)} aria-describedby="review-notes-count" />
      <span id="review-notes-count">{value.length}/{REVIEW_NOTE_LIMIT}</span></div>
  </div>;
}

