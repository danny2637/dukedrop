import { personById } from '../data/mock';

export function Avatar({ id, size = 36, ring = true, label }: { id: string; size?: number; ring?: boolean; label?: string }) {
  const p = personById(id);
  const name = id === 'me' ? 'You' : (p?.name ?? 'Student');
  const initials = name.split(' ').map((s) => s[0]).join('').slice(0, 2);
  const bg = id === 'me' ? '#6B4C73' : (p?.color ?? '#ccc');
  const dark = id === 'me' || id === 'jmu';
  return (
    <span
      role="img"
      aria-label={label ?? name}
      title={name}
      style={{ width: size, height: size, background: bg, fontSize: size * 0.38 }}
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full font-extrabold ${dark ? 'text-white' : 'text-[#3E2E46]'} ${ring ? 'ring-2 ring-surface' : ''}`}
    >
      {p?.emoji ?? initials}
    </span>
  );
}

export function AvatarStack({ ids, max = 5, size = 30 }: { ids: string[]; max?: number; size?: number }) {
  const shown = ids.slice(0, max);
  return (
    <div className="flex items-center">
      {shown.map((id, i) => (
        <span key={id + i} style={{ marginLeft: i ? -size * 0.3 : 0 }}>
          <Avatar id={id} size={size} />
        </span>
      ))}
      {ids.length > max && (
        <span style={{ marginLeft: -size * 0.3, width: size, height: size }} className="inline-flex items-center justify-center rounded-full bg-surface2 text-xs font-extrabold text-muted ring-2 ring-surface">
          +{ids.length - max}
        </span>
      )}
    </div>
  );
}
