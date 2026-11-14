import { CATEGORY_STYLE } from '../data/mock';
import { Icon } from './Icon';

/** Cover for a drop: the host's uploaded photo, or a category gradient with a line icon. */
export function DropCover({ category, image, alt, iconSize = 56 }: { category: string; image?: string; alt: string; iconSize?: number }) {
  if (image) return <img src={image} alt={alt} className="h-full w-full object-cover" />;
  const s = CATEGORY_STYLE[category] ?? CATEGORY_STYLE.Explore;
  return (
    <div role="img" aria-label={alt} className="relative flex h-full w-full items-center justify-center overflow-hidden" style={{ background: `linear-gradient(135deg, ${s.from}, ${s.to})` }}>
      <svg aria-hidden className="pixel absolute inset-0 h-full w-full opacity-40" viewBox="0 0 120 60" preserveAspectRatio="xMidYMid slice">
        <g fill="#fff">
          <rect x="12" y="10" width="2" height="2" /><rect x="30" y="22" width="1" height="1" /><rect x="88" y="8" width="2" height="2" /><rect x="104" y="26" width="1" height="1" /><rect x="70" y="14" width="1" height="1" />
        </g>
        <g fill="#fff" opacity=".4"><rect x="0" y="48" width="120" height="12" /><rect x="10" y="44" width="30" height="4" /><rect x="70" y="42" width="40" height="6" /></g>
      </svg>
      <span className="relative text-white/90 drop-shadow"><Icon name={s.icon} size={iconSize} strokeWidth={1.6} /></span>
    </div>
  );
}
