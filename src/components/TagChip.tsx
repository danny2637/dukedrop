interface Props {
  tag: string;
  selected?: boolean;
  onClick?: () => void;
  size?: 'sm' | 'md';
  label?: string;
}

/** Hashtag pill. Renders a <button> when clickable, otherwise a <span>. */
export function TagChip({ tag, selected, onClick, size = 'md', label }: Props) {
  const text = label ?? `#${tag}`;
  const base =
    size === 'sm'
      ? 'rounded-full px-2.5 py-0.5 text-xs font-bold'
      : 'min-h-[40px] rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap transition active:scale-95';
  const tone = selected ? 'bg-primary text-onprimary shadow-soft' : 'bg-surface text-ink border border-line hover:bg-surface2';
  if (!onClick) return <span className={`${base} ${size === 'sm' ? 'bg-surface2 text-primary' : tone}`}>{text}</span>;
  return (
    <button type="button" aria-pressed={!!selected} onClick={onClick} className={`${base} ${tone}`}>
      {text}
    </button>
  );
}
