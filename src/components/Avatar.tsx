import type { KeyboardEvent, MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/AppStore';

/**
 * A person's photo or initials. Tapping it opens their profile (your own goes to the Profile tab).
 * Pass link={false} when the avatar sits inside another button.
 */
export function Avatar({ id, size = 36, ring = true, link = true }: { id: string; size?: number; ring?: boolean; link?: boolean }) {
  const { personById, me } = useStore();
  const nav = useNavigate();
  const p = personById(id);
  const name = p?.name ?? 'Student';
  const initials = name.split(' ').map((s) => s[0]).join('').slice(0, 2).toUpperCase();
  const cls = `inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full font-extrabold text-[#3E2E46] ${ring ? 'ring-2 ring-surface' : ''}`;
  const face = p?.pfp ? (
    <img src={p.pfp} alt={link ? '' : name} title={name} style={{ width: size, height: size }} className={`${cls} object-cover`} />
  ) : (
    <span role={link ? undefined : 'img'} aria-label={link ? undefined : name} aria-hidden={link || undefined} title={name} style={{ width: size, height: size, background: p?.color ?? '#ccc', fontSize: size * 0.38 }} className={cls}>
      {initials}
    </span>
  );
  if (!link || !p) return face;
  const open = (e: MouseEvent | KeyboardEvent) => {
    // Avatars often sit inside a card link; open the profile instead of the card.
    e.preventDefault();
    e.stopPropagation();
    nav(id === me ? '/profile' : `/u/${id}`);
  };
  return (
    <span
      role="link"
      tabIndex={0}
      aria-label={`${name}’s profile`}
      onClick={open}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') open(e); }}
      className="inline-flex shrink-0 cursor-pointer rounded-full transition active:scale-95"
      style={{ width: size, height: size }}
    >
      {face}
    </span>
  );
}

export function AvatarStack({ ids, max = 5, size = 30 }: { ids: string[]; max?: number; size?: number }) {
  return (
    <div className="flex items-center">
      {ids.slice(0, max).map((id, i) => (
        <span key={id + i} style={{ marginLeft: i ? -size * 0.3 : 0 }}><Avatar id={id} size={size} /></span>
      ))}
      {ids.length > max && (
        <span style={{ marginLeft: -size * 0.3, width: size, height: size }} className="inline-flex items-center justify-center rounded-full bg-surface2 text-xs font-extrabold text-muted ring-2 ring-surface">+{ids.length - max}</span>
      )}
    </div>
  );
}
