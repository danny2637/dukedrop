/** Generated cover art: a cozy gradient scene with pixel stars and a big emoji. Uses the uploaded image if present. */
export function QuestArt({ emoji, art, image, alt, className = '' }: { emoji: string; art: [string, string]; image?: string; alt: string; className?: string }) {
  if (image) return <img src={image} alt={alt} className={`h-full w-full object-cover ${className}`} />;
  return (
    <div role="img" aria-label={alt} className={`relative h-full w-full overflow-hidden ${className}`} style={{ background: `linear-gradient(135deg, ${art[0]}, ${art[1]})` }}>
      <svg aria-hidden className="pixel absolute inset-0 h-full w-full opacity-60" viewBox="0 0 120 60" preserveAspectRatio="xMidYMid slice">
        <g fill="#fff">
          <rect x="12" y="10" width="2" height="2" />
          <rect x="30" y="22" width="1" height="1" />
          <rect x="88" y="8" width="2" height="2" />
          <rect x="104" y="26" width="1" height="1" />
          <rect x="70" y="14" width="1" height="1" />
        </g>
        <g fill="#fff" opacity=".35">
          <rect x="0" y="48" width="120" height="12" />
          <rect x="10" y="44" width="30" height="4" />
          <rect x="70" y="42" width="40" height="6" />
        </g>
      </svg>
      <span aria-hidden className="absolute inset-0 flex items-center justify-center text-6xl drop-shadow-[0_4px_0_rgba(0,0,0,.15)]">{emoji}</span>
    </div>
  );
}
