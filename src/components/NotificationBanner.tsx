import { useNavigate } from 'react-router-dom';
import { DROP_QUEST_ID } from '../data/mock';
import { useStore } from '../store/AppStore';
import { useNow } from '../lib/useNow';

/** "Quest drop" banner that slides down from the top of the phone frame. */
export function NotificationBanner() {
  const { dropVisible, hideDrop, quests, spotsLeft, join, isJoined } = useStore();
  const nav = useNavigate();
  const now = useNow(15000);
  const q = quests.find((x) => x.id === DROP_QUEST_ID);
  if (!dropVisible || !q) return null;
  const mins = Math.max(1, Math.round((q.start - now) / 60000));
  const left = spotsLeft(q);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[65] mx-auto max-w-[430px] px-3 pt-[max(env(safe-area-inset-top),10px)]">
      <div role="alert" className="animate-dropIn pointer-events-auto rounded-3xl border border-white/40 bg-[#2E2338]/95 p-4 text-white shadow-2xl backdrop-blur">
        <div className="flex items-start gap-3">
          <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F6C38B] to-[#E07A5F] text-2xl">{q.emoji}</span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#E8C27A]">New side quest nearby</p>
            <p className="mt-0.5 font-bold leading-snug">
              {q.title}, {left} {left === 1 ? 'spot' : 'spots'} left, leaving in {mins} min
            </p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <button
            className="btn flex-1 bg-white font-extrabold text-[#3E2E46]"
            onClick={() => {
              if (!isJoined(q.id) && left > 0) join(q.id);
              hideDrop();
              nav(`/quest/${q.id}`);
            }}
          >
            Join
          </button>
          <button className="btn flex-1 border border-white/30 text-white" onClick={hideDrop}>
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
