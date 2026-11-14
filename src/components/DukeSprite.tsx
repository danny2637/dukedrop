import { useEffect, useState } from 'react';

/**
 * Duke Dog animations, cut from "src/Royal Bulldog Pixel Animation Sprite Sheet.png" into strips in public/duke/.
 * Every frame is a 200×200 cell with at least 27px of empty margin around Duke, so nothing gets clipped. Neighboring dogs overlap in the sheet, so each dog was cut out with a
 * wide window and only the next dog's ear/paw (found along the gap between them) was removed. Frames were aligned to the first one by body shape, so Duke stays put
 * instead of jittering. The sheet's floating extras (zzz, ?, hearts, sparks) were cut out and are drawn
 * here as smooth overlays, because in the sheet they jump between frames.
 * Only a run of frames whose tail/cape matches is kept for each animation, and it plays forward then
 * backward, so there's no tail "wag" when the loop restarts.
 */
export type DukeAnim = 'idle' | 'sleep' | 'tilt' | 'happy' | 'excited';
export const CELL_W = 200;
export const CELL_H = 200;
/** Where Duke's feet and body sit inside a cell (for placing him in a scene). */
export const BODY = { left: 66, right: 142, top: 63, feet: 157 };
export const FRAMES: Record<DukeAnim, number> = { idle: 19, sleep: 8, tilt: 6, happy: 11, excited: 7 };
/** Frames per second. Change these to speed up or slow down each animation. */
const FPS: Record<DukeAnim, number> = { idle: 4, sleep: 3, tilt: 4, happy: 5, excited: 6 };
export const spriteUrl = (anim: DukeAnim) => `./duke/${anim}.png`;

// Load every strip up front so switching animations never flashes.
if (typeof window !== 'undefined') {
  (Object.keys(FRAMES) as DukeAnim[]).forEach((a) => {
    const img = new Image();
    img.src = spriteUrl(a);
  });
}

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Current frame for an animation, playing forward then backward. Holds frame 0 with reduced motion. */
export function useDukeFrame(anim: DukeAnim) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    setTick(0);
    if (reducedMotion()) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setTick((t) => t + 1);
    }, 1000 / FPS[anim]);
    return () => window.clearInterval(id);
  }, [anim]);
  const n = FRAMES[anim];
  if (n < 2) return 0;
  const t = tick % (2 * n - 2);
  return t < n ? t : 2 * n - 2 - t;
}

const INK = '#3B2F45';
const decoText = { fontFamily: 'Fredoka, Nunito, system-ui, sans-serif', fontWeight: 700, stroke: INK, strokeWidth: 1.4, paintOrder: 'stroke' as const };

/** zzz / ? / heart / sparks above Duke's head, in cell coordinates. */
function Decor({ anim }: { anim: DukeAnim }) {
  if (anim === 'sleep') {
    return (
      <g>
        <text className="duke-float" x={86} y={58} fontSize={13} fill="#9B7BE0" style={decoText}>z</text>
        <text className="duke-float" x={95} y={46} fontSize={17} fill="#7E57C2" style={{ ...decoText, animationDelay: '1.3s' }}>Z</text>
      </g>
    );
  }
  if (anim === 'tilt') {
    return <text className="duke-bob" x={88} y={58} fontSize={22} fill="#8E6BDB" style={decoText}>?</text>;
  }
  if (anim === 'happy') {
    return (
      <g>
        <path className="duke-float" transform="translate(88 40)" d="M6 11 L1.2 6 A3 3 0 0 1 6 2.2 A3 3 0 0 1 10.8 6 Z" fill="#9B6BE8" stroke={INK} strokeWidth={1.2} />
        <path className="duke-float" transform="translate(0 52) scale(.75)" d="M6 11 L1.2 6 A3 3 0 0 1 6 2.2 A3 3 0 0 1 10.8 6 Z" fill="#B48CF0" stroke={INK} strokeWidth={1.4} style={{ animationDelay: '1.2s' }} />
      </g>
    );
  }
  if (anim === 'excited') {
    return (
      <g stroke="#F2A531" strokeWidth={3} strokeLinecap="round">
        <line className="duke-blink" x1={88} y1={52} x2={97} y2={47} />
        <line className="duke-blink" x1={86} y1={42} x2={92} y2={34} style={{ animationDelay: '.25s' }} />
        <line className="duke-blink" x1={10} y1={50} x2={2} y2={45} style={{ animationDelay: '.5s' }} />
      </g>
    );
  }
  return null;
}

/**
 * Set to true to play the sprite-sheet frames again (e.g. once there's a cleaner, consistent sheet).
 * While false, Duke shows one clean frame per mood and moves with smooth CSS motion (see .duke-move-* in index.css),
 * because the AI-made frames don't line up and look wobbly when played in order.
 */
const PLAY_FRAMES = false;
/** Which frame to show for each mood while PLAY_FRAMES is off (picked for clean eyes/face). */
const STILL_FRAME: Partial<Record<DukeAnim, number>> = { happy: 5 };

/** Animated Duke for use inside an SVG scene (positioned in the scene's own units). */
export function DukeSvgSprite({ anim, x, y, width }: { anim: DukeAnim; x: number; y: number; width: number }) {
  const played = useDukeFrame(anim);
  const frame = PLAY_FRAMES ? played : (STILL_FRAME[anim] ?? 0);
  const height = (width * CELL_H) / CELL_W;
  return (
    <g key={anim} className={PLAY_FRAMES ? undefined : `duke-move duke-move-${anim}`}>
      <svg x={x} y={y} width={width} height={height} viewBox={`${frame * CELL_W} 0 ${CELL_W} ${CELL_H}`} overflow="hidden">
        <image href={spriteUrl(anim)} width={FRAMES[anim] * CELL_W} height={CELL_H} style={{ imageRendering: 'pixelated' }} />
      </svg>
      <svg x={x} y={y} width={width} height={height} viewBox={`0 0 ${CELL_W} ${CELL_H}`} overflow="visible">
        {/* decorations were laid out for a body starting at x=12, y=32 */}
        <g transform={`translate(${BODY.left - 12} ${BODY.top - 32})`}>
          <Decor anim={anim} />
        </g>
      </svg>
    </g>
  );
}

/**
 * Duke at a fixed pixel size (the 200×200 cell drawn `size` px wide), standing on a soft shadow.
 * Place it with its bottom edge where his feet should be: the cell's empty margin below his feet is pulled up.
 */
export function DukeFigure({ anim, size, className = '' }: { anim: DukeAnim; size: number; className?: string }) {
  const k = size / CELL_W;
  const below = (CELL_H - BODY.feet) * k; // empty margin under his feet
  return (
    <div className={`pointer-events-none relative ${className}`} style={{ width: size, height: size - below + 6 }}>
      <span aria-hidden className="absolute rounded-[50%] bg-black/15" style={{ bottom: 0, height: 10 * k, width: (BODY.right - BODY.left) * k * 0.9, left: ((BODY.left + BODY.right) / 2) * k - ((BODY.right - BODY.left) * k * 0.9) / 2 }} />
      <svg aria-hidden className="absolute left-0 top-0 overflow-visible" width={size} height={size} viewBox={`0 0 ${CELL_W} ${CELL_H}`}>
        <DukeSvgSprite anim={anim} x={0} y={0} width={CELL_W} />
      </svg>
    </div>
  );
}

/** Static head-and-crown crop of Duke, for small avatars. */
export function DukeHead({ size }: { size: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="67 57 74 74">
      <image href={spriteUrl('idle')} width={FRAMES.idle * CELL_W} height={CELL_H} />
    </svg>
  );
}
