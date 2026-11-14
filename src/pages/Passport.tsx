import { Link } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { PASSPORT_REWARD } from '../data/mock';
import { PageHeader } from '../components/PageHeader';
import { Stamp } from '../components/Stamp';
import { Icon } from '../components/Icon';

export default function Passport() {
  const { state } = useStore();
  const stamps = state.stamps;
  const tags = new Set(stamps.flatMap((s) => s.tags));
  const badges = [
    { id: 'major', icon: '🤝', name: 'Met someone outside your major', how: 'Complete a #meet-people quest', unlocked: tags.has('meet-people') },
    { id: 'hburg', icon: '🏙️', name: 'Explored Harrisonburg', how: 'Complete a quest off campus', unlocked: tags.has('harrisonburg') },
    { id: 'resource', icon: '🏛️', name: 'Visited a campus resource', how: 'Complete a campus resource quest', unlocked: tags.has('campus-resource') },
    { id: 'streak', icon: '🔥', name: 'Quest streak', how: 'Complete 4 quests', unlocked: stamps.length >= 4 },
  ];
  const pct = Math.min(100, Math.round((stamps.length / PASSPORT_REWARD.goal) * 100));
  const remaining = Math.max(0, PASSPORT_REWARD.goal - stamps.length);

  return (
    <div>
      <PageHeader title="Passport" sub={`${stamps.length} stamps collected`} right={<Link to="/crew" className="btn-ghost !px-4 text-sm"><Icon name="users" size={18} />Crew</Link>} />

      <section className="card mx-5 p-4" aria-labelledby="reward">
        <div className="flex items-center justify-between gap-3">
          <h2 id="reward" className="font-extrabold">🎁 {PASSPORT_REWARD.label}</h2>
          <span className="text-sm font-extrabold text-primary">{Math.min(stamps.length, PASSPORT_REWARD.goal)}/{PASSPORT_REWARD.goal}</span>
        </div>
        <div className="mt-3 h-3.5 overflow-hidden rounded-full bg-surface2" role="progressbar" aria-valuemin={0} aria-valuemax={PASSPORT_REWARD.goal} aria-valuenow={stamps.length} aria-label="Progress toward reward">
          <div className="h-full rounded-full bg-gradient-to-r from-[#A98BC4] to-[#E3AA4C] transition-all duration-700" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 text-sm text-muted">{remaining ? `${remaining} more ${remaining === 1 ? 'quest' : 'quests'} to unlock your reward.` : 'Reward unlocked! Show this screen at the JMU Bookstore.'}</p>
      </section>

      <h2 className="section-title px-5 pb-3 pt-6">Badges</h2>
      <ul className="grid grid-cols-2 gap-3 px-5">
        {badges.map((b) => (
          <li key={b.id} className={`card flex flex-col items-center p-4 text-center ${b.unlocked ? '' : 'opacity-60'}`}>
            <span aria-hidden className={`flex h-14 w-14 items-center justify-center rounded-full text-3xl ${b.unlocked ? 'bg-gold/20 ring-2 ring-gold' : 'bg-surface2 grayscale'}`}>{b.unlocked ? b.icon : '🔒'}</span>
            <span className="mt-2 text-sm font-extrabold leading-tight">{b.name}</span>
            <span className="mt-1 text-xs text-muted">{b.unlocked ? 'Unlocked' : b.how}</span>
          </li>
        ))}
      </ul>

      <h2 className="section-title px-5 pb-3 pt-6">Stamps</h2>
      {stamps.length ? (
        <div className="grid grid-cols-3 gap-x-3 gap-y-5 px-5">
          {stamps.map((s, i) => <Stamp key={s.id} stamp={s} index={i} />)}
        </div>
      ) : (
        <p className="px-5 text-muted">No stamps yet. Check in at a quest to earn one!</p>
      )}
    </div>
  );
}
