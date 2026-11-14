import type { ReactNode } from 'react';

/** Rows of a pixel sprite. Each char maps to a color in the palette; '.' is transparent. */
function Sprite({ rows, palette, x, y, px = 1 }: { rows: string[]; palette: Record<string, string>; x: number; y: number; px?: number }) {
  const rects: ReactNode[] = [];
  rows.forEach((row, r) => {
    let c = 0;
    while (c < row.length) {
      const ch = row[c];
      let run = 1;
      while (c + run < row.length && row[c + run] === ch) run++;
      if (ch !== '.' && palette[ch]) {
        rects.push(<rect key={`${r}-${c}`} x={x + c * px} y={y + r * px} width={run * px} height={px} fill={palette[ch]} />);
      }
      c += run;
    }
  });
  return <g>{rects}</g>;
}

// Sleepy puppy curled on a blanket (Duke Dog's sleepy cousin).
const PUPPY = [
  '..............kkkkkkk.........',
  '...........kkkgggggggkk.......',
  '..........kdddggwwwggddk......',
  '.........kddddgwwwwwgdddk.....',
  '.........kdddggwwwwwwgddk.....',
  '.........kddgkkkwwwkkkgdk.....',
  '..kkkkkkkkddgwwwwwwwwwwgdk....',
  '.kgggggggkdggwwwwkkwwwwgdk....',
  'kgggggggggkdgwwwkkkkwwwgk.....',
  'kggwwgggggggkwwwwppwwwkk......',
  'kgwwwwgggggggkkwwwwwkkgk......',
  'kgwwwwwgggggggggkkkkgggk......',
  '.kwwwwkwwwwkgggggwwwwkwwwwk...',
  '.kwwwwkwwwwk.kkkkwwwwkwwwwk...',
  '..kkkk.kkkk......kkkk.kkkk....',
];
const PUPPY_PAL = { k: '#4A3B52', g: '#A79DAD', d: '#7C7184', w: '#F8F3F6', p: '#E9A3B5' };

const MUG = [
  '.kkkkkkkk..',
  '.kwwwwwwkkk',
  '.kwwppwwk.k',
  '.kwppppwk.k',
  '.kwwppwwkkk',
  '.kwwwwwwk..',
  '..kkkkkk...',
];
const MUG_PAL = { k: '#6B5A70', w: '#FBF4EE', p: '#9C7BA8' };

const LAMP = [
  '...kkkkk...',
  '..kyyyyyk..',
  '.kyyyyyyyk.',
  '.kyykkkyyk.',
  '.kyykyyyyk.',
  '.kyyyyyyyk.',
  '..kkkkkkk..',
  '....kbk....',
  '....kbk....',
  '....kbk....',
  '..kkkbkkk..',
  '.kbbbbbbbk.',
];
const LAMP_PAL = { k: '#4A3640', y: '#F7D48A', b: '#8A6248' };

/**
 * The cozy pixel header from the design: night window, moon, clouds, lamp, books, mug,
 * and a sleeping puppy on a plaid blanket. Children render as overlay (e.g. a speech bubble).
 */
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
        {/* clouds */}
        <g fill="#FFFFFF" opacity=".75">
          <rect x="120" y="14" width="22" height="4" /><rect x="124" y="10" width="12" height="4" /><rect x="116" y="18" width="34" height="3" />
          <rect x="20" y="28" width="16" height="3" /><rect x="24" y="25" width="8" height="3" />
        </g>
        {/* moon + stars */}
        <g fill="#F6C66B">
          <rect x="146" y="27" width="3" height="1" /><rect x="144" y="28" width="2" height="4" /><rect x="145" y="32" width="2" height="1" /><rect x="146" y="33" width="4" height="1" />
        </g>
        <g fill="#F6C66B" className="animate-twinkle">
          <rect x="110" y="40" width="1" height="3" /><rect x="109" y="41" width="3" height="1" />
          <rect x="164" y="40" width="1" height="3" /><rect x="163" y="41" width="3" height="1" />
          <rect x="132" y="24" width="1" height="1" />
        </g>
        {/* window */}
        <g>
          <rect x="166" y="48" width="40" height="52" fill="#8C7A93" />
          <rect x="169" y="51" width="34" height="46" fill="#3E3462" />
          <rect x="185" y="51" width="2" height="46" fill="#8C7A93" />
          <rect x="169" y="70" width="34" height="2" fill="#8C7A93" />
          <g fill="#FFF3C4"><rect x="174" y="56" width="1" height="1" /><rect x="195" y="60" width="1" height="1" /><rect x="178" y="78" width="1" height="1" /><rect x="197" y="76" width="1" height="1" /></g>
          <g fill="#2B2445"><rect x="172" y="88" width="6" height="9" /><rect x="179" y="85" width="5" height="12" /><rect x="190" y="87" width="7" height="10" /><rect x="198" y="90" width="5" height="7" /></g>
          <rect x="163" y="98" width="44" height="3" fill="#A48DA8" />
        </g>
        {/* hanging plant */}
        <g fill="#7A9A5B">
          {[6, 12, 18, 24, 30].map((x, i) => (
            <g key={x}>
              <rect x={x} y={4} width="1" height={18 + (i % 3) * 8} fill="#5E7A45" />
              {Array.from({ length: 4 + (i % 3) }).map((_, j) => (
                <rect key={j} x={x + (j % 2 ? 1 : -2)} y={8 + j * 5} width="3" height="2" />
              ))}
            </g>
          ))}
        </g>
        {/* table */}
        <rect x="0" y="104" width="200" height="21" fill="#E6D6DE" />
        <rect x="0" y="103" width="200" height="2" fill="#D3BFCB" />
        {/* lamp glow + lamp */}
        <circle cx="26" cy="86" r="18" fill="url(#glow)" />
        <Sprite rows={LAMP} palette={LAMP_PAL} x={20} y={80} px={1.1} />
        <rect x="14" y="66" width="1" height="38" fill="#6B4C3A" />
        <rect x="14" y="66" width="10" height="1" fill="#6B4C3A" />
        {/* books */}
        <rect x="38" y="96" width="22" height="3" fill="#B98AA0" /><rect x="39" y="99" width="20" height="3" fill="#E3D3B8" /><rect x="37" y="102" width="23" height="2" fill="#8E6B92" />
        {/* blanket */}
        <g>
          <rect x="62" y="98" width="62" height="8" fill="#B9A2CF" />
          {[64, 72, 80, 88, 96, 104, 112, 120].map((x) => (
            <rect key={x} x={x} y="98" width="2" height="8" fill="#8F78AE" />
          ))}
          <rect x="62" y="101" width="62" height="1" fill="#8F78AE" />
          <rect x="62" y="105" width="62" height="1" fill="#E8DDF2" />
        </g>
        {/* puppy */}
        <g className="animate-floaty" style={{ transformOrigin: '90px 100px', animationDuration: '4s' }}>
          <Sprite rows={PUPPY} palette={PUPPY_PAL} x={70} y={84} px={1.1} />
        </g>
        {/* zzz sparks */}
        <g fill="#E6B44C" className="animate-twinkle">
          <rect x="106" y="80" width="3" height="1" transform="rotate(-35 106 80)" />
          <rect x="110" y="84" width="4" height="1" />
          <rect x="108" y="76" width="1" height="3" transform="rotate(25 108 76)" />
        </g>
        {/* mug + steam */}
        <Sprite rows={MUG} palette={MUG_PAL} x={142} y={95} px={1.2} />
        <g fill="#FFFFFF" opacity=".8" className="animate-twinkle">
          <rect x="146" y="88" width="1" height="3" /><rect x="147" y="85" width="1" height="3" /><rect x="149" y="89" width="1" height="3" /><rect x="150" y="86" width="1" height="3" />
        </g>
      </svg>
      {children}
    </div>
  );
}

/** Pixel-bordered speech bubble used over the scene. */
export function SpeechBubble({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-2xl border-[3px] border-[#4A3B52] bg-[#FFFBF7] px-4 py-2 text-center font-extrabold text-[#3E2E46] shadow-[3px_3px_0_#4A3B52] ${className}`}>
      {children}
      <span aria-hidden className="absolute -bottom-[11px] left-10 h-0 w-0 border-l-[10px] border-r-[4px] border-t-[11px] border-l-transparent border-r-transparent border-t-[#4A3B52]" />
      <span aria-hidden className="absolute -right-3 -top-3 flex h-7 w-7 items-center justify-center rounded-lg border-[3px] border-[#4A3B52] bg-[#FFFBF7] text-xs text-[#9C6B95]">♥</span>
    </div>
  );
}
