import type { QuestKind } from '../types';

export function VerifiedBadge() {
  return (
    <span title="Verified JMU host" aria-label="Verified host" className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#5B8DEF] text-[10px] font-black text-white">
      ✓
    </span>
  );
}

export function OfficialBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-jmu px-2.5 py-1 text-xs font-extrabold text-[#F4E7B5] shadow">
      <span aria-hidden>🐾</span> Official JMU
    </span>
  );
}

export function KindLabel({ kind }: { kind: QuestKind }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold shadow ${kind === 'Crew' ? 'bg-[#2E2338] text-[#E9D8F7]' : 'bg-white/90 text-[#3E2E46]'}`}>
      {kind === 'Crew' ? '🔒 Crew' : '🌐 Open'}
    </span>
  );
}
