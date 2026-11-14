import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { useNow } from '../lib/useNow';
import { DropCover } from './DropCover';

/** "New drop nearby" banner that slides down from the top. */
export function NotificationBanner() {
  const { banner, hideBanner, drops, spotsLeft, join, isJoined } = useStore();
  const nav = useNavigate();
  const now = useNow(15000);
  const d = drops.find((x) => x.id === banner);
  if (!d) return null;
  const mins = Math.max(1, Math.round((d.start - now) / 60000));
  const when = mins < 120 ? `starts in ${mins} min` : new Date(d.start).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' });
  const left = spotsLeft(d);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[65] mx-auto max-w-[430px] px-3 pt-[max(env(safe-area-inset-top),10px)]">
      <div role="alert" className="animate-dropIn pointer-events-auto rounded-3xl border border-white/40 bg-[#2E2338]/95 p-4 text-white shadow-2xl backdrop-blur">
        <div className="flex items-start gap-3">
          <span className="h-11 w-11 shrink-0 overflow-hidden rounded-2xl"><DropCover category={d.category} image={d.image} alt="" iconSize={22} /></span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#E8C27A]">New drop nearby</p>
            <p className="mt-0.5 font-bold leading-snug">{d.title}, {left} {left === 1 ? 'spot' : 'spots'} left, {when}</p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <button className="btn flex-1 bg-white font-extrabold text-[#3E2E46]" onClick={() => { if (!isJoined(d.id) && left > 0) join(d.id); hideBanner(); nav(`/drop/${d.id}`); }}>Join</button>
          <button className="btn flex-1 border border-white/30 text-white" onClick={hideBanner}>Dismiss</button>
        </div>
      </div>
    </div>
  );
}
