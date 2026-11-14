import { useStore } from '../store/AppStore';

export function Avatar({ id, size = 36, ring = true }: { id: string; size?: number; ring?: boolean }) {
  const { personById } = useStore();
  const p = personById(id);
  const name = p?.name ?? 'Student';
  const initials = name.split(' ').map((s) => s[0]).join('').slice(0, 2).toUpperCase();
  const cls = `inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full font-extrabold text-[#3E2E46] ${ring ? 'ring-2 ring-surface' : ''}`;
  if (p?.pfp) return <img src={p.pfp} alt={name} title={name} style={{ width: size, height: size }} className={`${cls} object-cover`} />;
  return (
    <span role="img" aria-label={name} title={name} style={{ width: size, height: size, background: p?.color ?? '#ccc', fontSize: size * 0.38 }} className={cls}>
      {initials}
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
