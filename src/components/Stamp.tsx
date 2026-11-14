import type { Stamp as StampT } from '../types';
import { QuestArt } from './QuestArt';

export function Stamp({ stamp, index = 0 }: { stamp: StampT; index?: number }) {
  const rot = [-3, 2, -1.5, 3, -2, 1][index % 6];
  return (
    <figure className="animate-pop" style={{ animationDelay: `${index * 60}ms` }}>
      <div
        style={{ transform: `rotate(${rot}deg)` }}
        className="relative rounded-xl border-[3px] border-dashed border-primary/50 bg-surface p-1.5 shadow-card"
      >
        <div className="aspect-square overflow-hidden rounded-lg">
          <QuestArt emoji={stamp.emoji} art={stamp.art} image={stamp.photo} alt={`Group photo from ${stamp.title}`} />
        </div>
        <span aria-hidden className="absolute -right-2 -top-2 flex h-8 w-8 rotate-12 items-center justify-center rounded-full border-2 border-gold bg-surface text-sm font-black text-gold">
          ✓
        </span>
      </div>
      <figcaption className="mt-2 text-center">
        <span className="block truncate text-xs font-extrabold">{stamp.title}</span>
        <span className="block text-[11px] text-muted">{new Date(stamp.at).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
      </figcaption>
    </figure>
  );
}
