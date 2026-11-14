import { useEffect, useState } from 'react';

/**
 * Duke Dog animations, cut from the "Chibi Bulldog Pixel Sprite Sheet" into strips in public/duke/.
 * Every frame is a 150×160 cell with Duke standing on the same spot, so animations can swap cleanly.
 */
export type DukeAnim = 'idle' | 'sleep' | 'tilt' | 'happy' | 'excited';
export const CELL_W = 150;
export const CELL_H = 160;
export const FRAMES: Record<DukeAnim, number> = { idle: 11, sleep: 14, tilt: 14, happy: 14, excited: 13 };
const FPS: Record<DukeAnim, number> = { idle: 8, sleep: 6, tilt: 10, happy: 12, excited: 14 };
export const spriteUrl = (anim: DukeAnim) => `./duke/${anim}.png`;

// Load every strip up front so switching animations never flashes.
if (typeof window !== 'undefined') {
  (Object.keys(FRAMES) as DukeAnim[]).forEach((a) => {
    const img = new Image();
    img.src = spriteUrl(a);
  });
}

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Current frame for an animation. Holds frame 0 when the user prefers reduced motion. */
export function useDukeFrame(anim: DukeAnim) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    setFrame(0);
    if (reducedMotion()) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setFrame((f) => (f + 1) % FRAMES[anim]);
    }, 1000 / FPS[anim]);
    return () => window.clearInterval(id);
  }, [anim]);
  return frame;
}

/** Animated Duke for use inside an SVG scene (positioned in the scene's own units). */
export function DukeSvgSprite({ anim, x, y, width }: { anim: DukeAnim; x: number; y: number; width: number }) {
  const frame = useDukeFrame(anim);
  const height = (width * CELL_H) / CELL_W;
  return (
    <svg x={x} y={y} width={width} height={height} viewBox={`${frame * CELL_W} 0 ${CELL_W} ${CELL_H}`} overflow="hidden">
      <image href={spriteUrl(anim)} width={FRAMES[anim] * CELL_W} height={CELL_H} />
    </svg>
  );
}

/** Static head-and-crown crop of Duke, for small avatars. */
export function DukeHead({ size }: { size: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="22 6 98 98">
      <image href={spriteUrl('idle')} width={FRAMES.idle * CELL_W} height={CELL_H} />
    </svg>
  );
}
