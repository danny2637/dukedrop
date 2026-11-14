import type { Vibe } from '../types';

export const VIBES: Vibe[] = ['Going out', 'Relaxing', 'Studying'];

const STYLE: Record<Vibe, string> = {
  'Going out': 'bg-[#F7E6C8] text-[#8A5A12] dark:bg-[#4a3a1c] dark:text-[#f2cf8e]',
  Relaxing: 'bg-[#DDEFE3] text-[#2F6B45] dark:bg-[#24402f] dark:text-[#a6e0ba]',
  Studying: 'bg-[#E3DAF2] text-[#53397A] dark:bg-[#3a2d52] dark:text-[#d6c4f5]',
};

export function VibeBadge({ vibe }: { vibe: Vibe }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-extrabold ${STYLE[vibe]}`}>{vibe}</span>;
}
