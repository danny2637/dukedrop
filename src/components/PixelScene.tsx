import type { ReactNode } from 'react';
import { DukeHead, DukeSvgSprite, type DukeAnim } from './DukeSprite';

/** Duke's head, used as the chat avatar. */
export function DukeAvatar({ size = 36 }: { size?: number }) {
  return (
    <span role="img" aria-label="Duke Dog" className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-lav/50 ring-2 ring-surface" style={{ width: size, height: size }}>
      <DukeHead size={size * 0.92} />
    </span>
  );
}

/** Duke Dog on his own (no room behind him). `children` overlays the area (e.g. a speech bubble). */
export function PixelScene({ children, height = 250, anim = 'idle', onDukeTap }: { children?: ReactNode; height?: number; anim?: DukeAnim; onDukeTap?: () => void }) {
  return (
    <div className="relative overflow-hidden" style={{ height }}>
      <svg aria-hidden className="absolute inset-0 h-full w-full" viewBox="0 0 200 125" preserveAspectRatio="xMidYMax slice">
        {/* soft shadow so Duke doesn't float */}
        <ellipse cx="96" cy="105.5" rx="17" ry="2.6" fill="#000" opacity=".14" />
        <DukeSvgSprite anim={anim} x={44.5} y={28.6} width={98} />
      </svg>
      {onDukeTap && (
        <button type="button" aria-label="Pet Duke" onClick={onDukeTap} className="absolute bottom-[8%] left-1/2 h-[45%] w-[28%] -translate-x-[54%] rounded-full" />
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
