import { Link } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { MET_PEOPLE, personById } from '../data/mock';
import { PageHeader } from '../components/PageHeader';
import { Avatar } from '../components/Avatar';
import { VerifiedBadge } from '../components/Badges';
import { Icon } from '../components/Icon';
import { useToast } from '../components/Toast';

export default function Crew() {
  const { state, toggleCrew, block } = useStore();
  const toast = useToast();
  const people = MET_PEOPLE.filter((m) => !state.blocked.includes(m.personId));
  const crewCount = state.crew.filter((id) => !state.blocked.includes(id)).length;
  return (
    <div>
      <PageHeader title="Crew" sub={`${crewCount} in your crew`} back />
      <div className="px-5">
        <Link to="/host?type=crew" className="btn-primary w-full">
          <Icon name="plus" size={18} /> Start a Crew quest
        </Link>
        <p className="mt-2 text-center text-xs text-muted">Crew quests are only visible to people in your crew.</p>
      </div>
      <h2 className="section-title px-5 pb-2 pt-6">People from past quests</h2>
      <ul className="space-y-3 px-5">
        {people.map(({ personId, questTitle }) => {
          const p = personById(personId)!;
          const inCrew = state.crew.includes(personId);
          return (
            <li key={personId} className="card flex items-center gap-3 p-3">
              <Avatar id={personId} size={46} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 font-extrabold">{p.name} {p.verified && <VerifiedBadge />}</p>
                <p className="truncate text-xs text-muted">{p.year} · {p.major}</p>
                <p className="truncate text-xs text-muted">Met at: {questTitle}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <button
                  onClick={() => { toggleCrew(personId); toast(inCrew ? `${p.name} removed from crew` : `${p.name} added to your crew`, inCrew ? '👋' : '💜'); }}
                  className={inCrew ? 'btn border border-good/40 bg-good/10 !px-3 text-sm text-good' : 'btn-primary !px-3 text-sm'}
                  aria-pressed={inCrew}
                >
                  {inCrew ? '✓ In crew' : 'Add to crew'}
                </button>
                <button onClick={() => { block(personId); toast(`${p.name} blocked`, '🚫'); }} className="min-h-[32px] text-xs font-bold text-muted underline">Block</button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
