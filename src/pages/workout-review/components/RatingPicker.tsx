import type { WorkoutReview } from '../../../features/workout/types';

export const options: { value: WorkoutReview['rating']; label: string; color: string }[] = [
  { value: 1, label: 'Muito ruim', color: '#ef5350' }, { value: 2, label: 'Ruim', color: '#f58a16' },
  { value: 3, label: 'Regular', color: '#e8b400' }, { value: 4, label: 'Bom', color: '#18a54b' },
  { value: 5, label: 'Excelente', color: '#00874b' },
];

export function RatingFace({ value }: { value: WorkoutReview['rating'] }) {
  return <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
    <circle cx="20" cy="20" r="17" /><circle cx="14" cy="16" r="1.2" fill="currentColor" /><circle cx="26" cy="16" r="1.2" fill="currentColor" />
    {value < 3 ? <path d={value === 1 ? 'M12 29Q20 17 28 29' : 'M13 28Q20 20 27 28'} />
      : value === 3 ? <path d="M13 27h14" />
      : value === 4 ? <path d="M13 25Q20 35 27 25" />
      : <path d="M12 24h16Q26 36 20 32Q14 32 12 24Z" />}
  </svg>;
}

export function RatingPicker({ value, onChange }: { value: WorkoutReview['rating'] | null; onChange: (value: WorkoutReview['rating']) => void }) {
  return <fieldset className="rating-picker"><legend className="review-sr-only">Como foi seu treino hoje?</legend>
    {options.map((option) => <label key={option.value} className={value === option.value ? 'rating-option selected' : 'rating-option'}>
      <input type="radio" name="workout-rating" value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} />
      <span className="rating-face" style={{ color: option.color }}><RatingFace value={option.value} /></span><span>{option.label}</span>
    </label>)}
  </fieldset>;
}

