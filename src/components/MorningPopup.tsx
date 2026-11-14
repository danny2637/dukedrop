import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { MOOD_LABELS } from '../lib/duke';
import { greeting } from '../lib/time';
import { DukeAvatar } from './PixelScene';
import { MoodSlider } from './MoodSlider';

/** Daily check-in that pops up the first time the app opens each day. */
export function MorningPopup() {
  const { account, startCheckin, answerDuke, dismissPopup } = useStore();
  const nav = useNavigate();
  const [mood, setMood] = useState(3);
  if (!account) return null;
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Daily check-in" className="fixed inset-0 z-[85] flex items-end justify-center bg-[#1a1020]/55 p-3 pb-[max(env(safe-area-inset-bottom),12px)] sm:items-center">
      <div className="animate-pop w-full max-w-[400px] rounded-3xl bg-bg p-5 shadow-2xl">
        <div className="flex items-center gap-3">
          <DukeAvatar size={52} />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-primary">Daily check-in</p>
            <h2 className="text-xl font-extrabold">{greeting().replace(/[.?]$/, '')}, {account.firstName}!</h2>
          </div>
        </div>
        <p className="mt-3 text-muted">How are you feeling today?</p>
        <MoodSlider value={mood} onChange={setMood} />
        <button
          className="btn-primary mt-5 w-full text-lg"
          onClick={() => {
            startCheckin();
            setTimeout(() => answerDuke(MOOD_LABELS[mood - 1], String(mood)), 0);
            nav('/duke');
          }}
        >
          Check in
        </button>
        <button className="mt-2 min-h-[44px] w-full text-sm font-bold text-muted" onClick={dismissPopup}>Later</button>
      </div>
    </div>,
    document.body,
  );
}
