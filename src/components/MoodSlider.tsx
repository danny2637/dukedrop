import { MOOD_LABELS } from '../lib/duke';

/** 5-step mood slider from the original design (paw thumb, purple to gold). */
export function MoodSlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="mt-3">
      <div className="flex items-center gap-3">
        <span className="text-[11px] font-bold text-muted">Not great</span>
        <label htmlFor="mood" className="sr-only">Mood from 1 to 5</label>
        <input id="mood" type="range" min={1} max={5} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mood flex-1" aria-valuetext={MOOD_LABELS[value - 1]} />
        <span className="text-[11px] font-bold text-muted">Wonderful</span>
      </div>
      <p className="mt-2 text-center text-lg font-extrabold" aria-hidden>{MOOD_LABELS[value - 1]}</p>
    </div>
  );
}
