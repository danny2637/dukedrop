import type { ReactNode } from 'react';
import { BODY, CELL_W, DukeFigure, DukeHead, type DukeAnim } from './DukeSprite';

/** Duke's head, used as the chat avatar. */
export function DukeAvatar({ size = 36 }: { size?: number }) {
  return (
    <span role="img" aria-label="Duke Dog" className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-lav/50 ring-2 ring-surface" style={{ width: size, height: size }}>
      <DukeHead size={size * 0.92} />
    </span>
  );
}

/** Big Duke Dog on his own, feet at the bottom. `children` overlays the area (e.g. a speech bubble). */
export function PixelScene({ children, height = 250, anim = 'idle', dukeSize = 320, onDukeTap }: { children?: ReactNode; height?: number; anim?: DukeAnim; dukeSize?: number; onDukeTap?: () => void }) {
  return (
    <div className="relative overflow-hidden" style={{ height }}>
      <div className="absolute inset-x-0 bottom-2 flex justify-center">
        {/* nudge so his body (not the empty cell) is centered */}
        <div style={{ transform: `translateX(${(0.5 - (BODY.left + BODY.right) / 2 / CELL_W) * dukeSize}px)` }}>
          <DukeFigure anim={anim} size={dukeSize} />
        </div>
      </div>
      {onDukeTap && (
        <button type="button" aria-label="Pet Duke" onClick={onDukeTap} className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full" style={{ width: dukeSize * 0.45, height: dukeSize * 0.5 }} />
      )}
      {children}
    </div>
  );
}

/** Pixel-bordered speech bubble used over the scene. */
export function SpeechBubble({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-2xl border-[3px] border-[#3B2F45] bg-[#FFFBF7] px-4 py-2 text-center font-extrabold text-[#3E2E46] shadow-[3px_3px_0_#3B2F45] ${className}`}>
      {children}
      <span aria-hidden className="absolute -bottom-[11px] left-1/2 h-0 w-0 -translate-x-1/2 border-l-[8px] border-r-[8px] border-t-[11px] border-l-transparent border-r-transparent border-t-[#3B2F45]" />
    </div>
  );
}
