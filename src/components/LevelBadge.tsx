import type { Level } from '../types';

const STYLE: Record<Level, { cls: string; icon: string; hint: string }> = {
  Chill: { cls: 'bg-[#DDEFE3] text-[#2F6B45] dark:bg-[#24402f] dark:text-[#a6e0ba]', icon: '🍃', hint: 'Low-key, easy to join' },
  Social: { cls: 'bg-[#F7E6C8] text-[#8A5A12] dark:bg-[#4a3a1c] dark:text-[#f2cf8e]', icon: '☀️', hint: 'Chatty and active' },
  Bold: { cls: 'bg-[#F6D5D9] text-[#9A2F3C] dark:bg-[#4d2329] dark:text-[#f3a9b3]', icon: '🔥', hint: 'New-ish experience' },
};

export function LevelBadge({ level }: { level: Level }) {
  const s = STYLE[level];
  return (
    <span title={s.hint} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ${s.cls}`}>
      <span aria-hidden>{s.icon}</span>
      {level}
    </span>
  );
}
