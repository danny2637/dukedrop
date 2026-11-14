import type { ReactNode } from 'react';

/** Rows of a pixel sprite. Each char maps to a palette color; '.' is transparent. */
function Sprite({ rows, palette, x, y, px = 1 }: { rows: string[]; palette: Record<string, string>; x: number; y: number; px?: number }) {
  const rects: ReactNode[] = [];
  rows.forEach((row, r) => {
    let c = 0;
    while (c < row.length) {
      const ch = row[c];
      let run = 1;
      while (c + run < row.length && row[c + run] === ch) run++;
      if (ch !== '.' && palette[ch]) rects.push(<rect key={`${r}-${c}`} x={x + c * px} y={y + r * px} width={run * px} height={px} fill={palette[ch]} />);
      c += run;
    }
  });
  return <g>{rects}</g>;
}

// Duke Dog: a crowned bulldog lounging on a blanket.
const DUKE = [
  '...................y...y...y........',
  '...................yy.yyy.yy........',
  '...................yyyyryyyy........',
  '...................ooooooooo........',
  '.................kkkkkkkkkkkkk......',
  '..............kddkgggggggggggkddk...',
  '.............kdddkgggwwgwwgggkdddk..',
  '.............kddkggkkgggggkkggkddk..',
  '..............kgggehgggggggehgggk...',
  '...kkkkkkkkkkkkgggeegggggggeegggk...',
  '..kgggggggggggkggwwwwwwwwwwwwwggk...',
  '.kgggddgggggggkgwwwwwnnnnnwwwwwgk...',
  '.kggdddgggggggkwwwwwwwnnnwwwwwwwk...',
  'kgggddggggggggkwwkwwwwwkwwwwwkwwk...',
  'kggggggggwwwwwkwwwkkkkkpkkkkkwwwk...',
  'kgwwwgggwwwwkk.kuuuuuuuyuuuuuuuk....',
  'kgwwwkkkwwwwkk.kwwwwk.....kwwwwk....',
  '.kkkk.kkkkkk....kkkk.......kkkk.....',
];
const DUKE_PAL = { k: '#3B2F45', g: '#B9B4C4', d: '#8E879C', w: '#F6F2F7', n: '#2D2433', e: '#2D2433', h: '#FFFFFF', p: '#E7A3B6', y: '#F2C14E', o: '#C8932A', r: '#9B5DE5', u: '#6B3FA0' };

/** Just Duke's head, used as the chat avatar. */
export function DukeAvatar({ size = 36 }: { size?: number }) {
  const head = DUKE.slice(0, 16).map((r) => r.slice(13, 34));
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-lav/50 ring-2 ring-surface" style={{ width: size, height: size }}>
      <svg aria-label="Duke Dog" role="img" viewBox="-2 -1 25 19" width={size * 0.82} height={size * 0.82} className="pixel">
        <Sprite rows={head} palette={DUKE_PAL} x={0} y={0} />
      </svg>
    </span>
  );
}

const LAMP = ['...kkkkk...', '..kyyyyyk..', '.kyyyyyyyk.', '.kyyyyyyyk.', '..kkkkkkk..', '....kbk....', '....kbk....', '....kbk....', '..kkkbkkk..', '.kbbbbbbbk.'];
const LAMP_PAL = { k: '#4A3640', y: '#F7D48A', b: '#8A6248' };

/** The cozy pixel room with Duke Dog. `children` overlays the scene (e.g. a speech bubble). */
export function PixelScene({ children, height = 250 }: { children?: ReactNode; height?: number }) {
  return (
    <div className="relative overflow-hidden" style={{ height }}>
      <svg aria-hidden className="pixel absolute inset-0 h-full w-full" viewBox="0 0 200 125" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgb(var(--lav))" stopOpacity=".55" />
            <stop offset="1" stopColor="rgb(var(--bg))" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="glow" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#FFE3A3" stopOpacity=".8" />
            <stop offset="1" stopColor="#FFE3A3" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="200" height="125" fill="url(#sky)" />
        <g fill="#FFFFFF" opacity=".75">
          <rect x="120" y="14" width="22" height="4" /><rect x="124" y="10" width="12" height="4" /><rect x="116" y="18" width="34" height="3" />
          <rect x="20" y="28" width="16" height="3" /><rect x="24" y="25" width="8" height="3" />
        </g>
        <g fill="#F6C66B">
          <rect x="146" y="27" width="3" height="1" /><rect x="144" y="28" width="2" height="4" /><rect x="145" y="32" width="2" height="1" /><rect x="146" y="33" width="4" height="1" />
        </g>
        <g fill="#F6C66B" className="animate-twinkle">
          <rect x="110" y="40" width="1" height="3" /><rect x="109" y="41" width="3" height="1" />
          <rect x="164" y="40" width="1" height="3" /><rect x="163" y="41" width="3" height="1" />
        </g>
        {/* window with a purple JMU pennant */}
        <g>
          <rect x="166" y="48" width="40" height="52" fill="#8C7A93" />
          <rect x="169" y="51" width="34" height="46" fill="#3E3462" />
          <rect x="185" y="51" width="2" height="46" fill="#8C7A93" />
          <rect x="169" y="70" width="34" height="2" fill="#8C7A93" />
          <g fill="#FFF3C4"><rect x="174" y="56" width="1" height="1" /><rect x="195" y="60" width="1" height="1" /><rect x="178" y="78" width="1" height="1" /><rect x="197" y="76" width="1" height="1" /></g>
          <g fill="#2B2445"><rect x="172" y="88" width="6" height="9" /><rect x="179" y="85" width="5" height="12" /><rect x="190" y="87" width="7" height="10" /><rect x="198" y="90" width="5" height="7" /></g>
          <rect x="163" y="98" width="44" height="3" fill="#A48DA8" />
        </g>
        <g>
          <rect x="140" y="56" width="1" height="20" fill="#6B4C3A" />
          <path d="M141 56 L160 61 L141 66 Z" fill="#450084" />
          <rect x="146" y="60" width="6" height="2" fill="#CBB677" />
        </g>
        <g fill="#7A9A5B">
          {[6, 12, 18, 24, 30].map((x, i) => (
            <g key={x}>
              <rect x={x} y={4} width="1" height={18 + (i % 3) * 8} fill="#5E7A45" />
              {Array.from({ length: 4 + (i % 3) }).map((_, j) => <rect key={j} x={x + (j % 2 ? 1 : -2)} y={8 + j * 5} width="3" height="2" />)}
            </g>
          ))}
        </g>
        <rect x="0" y="104" width="200" height="21" fill="#E6D6DE" />
        <rect x="0" y="103" width="200" height="2" fill="#D3BFCB" />
        <circle cx="26" cy="88" r="18" fill="url(#glow)" />
        <Sprite rows={LAMP} palette={LAMP_PAL} x={20} y={88} px={1.1} />
        <rect x="38" y="96" width="22" height="3" fill="#B98AA0" /><rect x="39" y="99" width="20" height="3" fill="#E3D3B8" /><rect x="37" y="102" width="23" height="2" fill="#8E6B92" />
        {/* purple and gold blanket */}
        <g>
          <rect x="56" y="100" width="82" height="7" fill="#9E86C8" />
          {[58, 66, 74, 82, 90, 98, 106, 114, 122, 130].map((x) => <rect key={x} x={x} y="100" width="2" height="7" fill="#6B3FA0" />)}
          <rect x="56" y="103" width="82" height="1" fill="#E3C46A" />
        </g>
        <g className="animate-floaty" style={{ transformOrigin: '96px 100px', animationDuration: '4s' }}>
          <Sprite rows={DUKE} palette={DUKE_PAL} x={66} y={73} px={1.6} />
        </g>
        <g fill="#FBF4EE"><rect x="144" y="95" width="9" height="8" /><rect x="153" y="97" width="2" height="4" /></g>
        <rect x="146" y="97" width="4" height="3" fill="#9C7BA8" />
        <g fill="#FFFFFF" opacity=".8" className="animate-twinkle"><rect x="146" y="89" width="1" height="3" /><rect x="148" y="86" width="1" height="3" /><rect x="150" y="90" width="1" height="3" /></g>
      </svg>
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
