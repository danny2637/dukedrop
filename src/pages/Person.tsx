import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { housingLabel } from '../data/mock';
import { timeAgo } from '../lib/time';
import { PageHeader } from '../components/PageHeader';
import { DropRow } from '../components/DropCard';
import { Icon } from '../components/Icon';
import { useToast } from '../components/Toast';

/** Someone else's profile, opened by tapping their avatar anywhere in the app. */
export default function Person() {
  const { id = '' } = useParams();
  const { personById, me, account, drops, posts, membersOf, state, block, priv } = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const p = personById(id);
  if (id === me) return <Navigate to="/profile" replace />;
  if (!p) {
    return (
      <div>
        <PageHeader title="Profile" back />
        <p className="card mx-5 p-4 text-muted">This student isn’t on DukeDrop anymore.</p>
      </div>
    );
  }

  const first = p.name.split(' ')[0];
  const mine = account?.interests ?? [];
  const interests = [...(p.interests ?? [])].sort((a, b) => Number(mine.includes(b)) - Number(mine.includes(a)));
  const shared = interests.filter((t) => mine.includes(t));
  const now = Date.now();
  const upcoming = (d: (typeof drops)[number]) => d.start + d.durationMin * 60000 > now;
  const hosting = drops.filter((d) => upcoming(d) && (d.hostId === id || d.coHostIds.includes(id)));
  const going = drops.filter((d) => upcoming(d) && !hosting.includes(d) && membersOf(d).includes(id));
  const together = drops.filter((d) => [d.hostId, ...membersOf(d)].includes(id) && [d.hostId, ...membersOf(d)].includes(me));
  const theirPosts = posts.filter((x) => x.authorId === id).slice(0, 3);
  const dropPhotos = Object.values(state.shared.photos).flat().filter((x) => x.authorId === id).map((x) => x.photo);
  const photos = [...(p.photos ?? []), ...dropPhotos].slice(0, 9);
  const blocked = priv.blocked.includes(id);

  return (
    <div className="space-y-6 pb-4">
      <div className="px-5 pt-2">
        <button className="icon-btn" aria-label="Go back" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))}><Icon name="back" /></button>
      </div>

      <section className="-mt-6 px-5 text-center">
        {p.pfp ? (
          <img src={p.pfp} alt={`${p.name}’s profile photo`} className="mx-auto h-28 w-28 rounded-full object-cover ring-4 ring-surface" />
        ) : (
          <span aria-hidden className="mx-auto flex h-28 w-28 items-center justify-center rounded-full text-4xl font-extrabold text-[#3E2E46] ring-4 ring-surface" style={{ background: p.color }}>
            {p.name.split(' ').map((s) => s[0]).join('').slice(0, 2)}
          </span>
        )}
        <h1 className="mt-3 text-2xl font-extrabold">{p.name}</h1>
        <p className="text-muted">{p.year} · {p.major}{p.pronouns ? ` · ${p.pronouns}` : ''}</p>
        <div className="mt-1 flex flex-wrap justify-center gap-1.5">
          {p.verified && <span className="inline-flex items-center gap-1 rounded-full bg-[#5B8DEF]/15 px-2.5 py-0.5 text-xs font-extrabold text-[#3F6FD8]"><Icon name="check" size={12} strokeWidth={3} /> Verified JMU student</span>}
          {p.housing && <span className="inline-flex items-center gap-1 rounded-full bg-surface2 px-2.5 py-0.5 text-xs font-bold text-muted"><Icon name="pin" size={12} /> {housingLabel(p.housing)}</span>}
        </div>
        {p.bio && <p className="mx-auto mt-3 max-w-xs">{p.bio}</p>}
      </section>

      {together.length > 0 && (
        <p className="mx-5 flex items-center gap-2 rounded-2xl bg-gold/15 p-3 text-sm font-bold text-[#8A5A12] dark:text-gold">
          <Icon name="users" size={18} /> You’re both in {together.length === 1 ? together[0].title : `${together.length} drops`}
        </p>
      )}

      {interests.length > 0 && (
        <section className="mx-5" aria-labelledby="p-int">
          <div className="mb-2 flex items-end justify-between">
            <h2 id="p-int" className="section-title">Interests</h2>
            {shared.length > 0 && <span className="text-xs font-bold text-primary">{shared.length} in common</span>}
          </div>
          <div className="flex flex-wrap gap-2">
            {interests.map((t) => (
              <span key={t} className={`rounded-full px-3 py-1.5 text-sm font-bold ${mine.includes(t) ? 'bg-primary text-onprimary' : 'border border-line bg-surface'}`}>#{t}</span>
            ))}
          </div>
        </section>
      )}

      {p.lookingFor && p.lookingFor.length > 0 && (
        <section className="mx-5" aria-labelledby="p-look">
          <h2 id="p-look" className="section-title mb-2">{first} is hoping to find</h2>
          <ul className="card divide-y divide-line">
            {p.lookingFor.map((g) => <li key={g} className="flex items-center gap-2 p-3 text-sm font-bold"><Icon name="sparkle" size={16} className="text-primary" /> {g}</li>)}
          </ul>
        </section>
      )}

      {photos.length > 0 && (
        <section className="mx-5" aria-labelledby="p-photos">
          <h2 id="p-photos" className="section-title mb-2">Photos</h2>
          <div className="grid grid-cols-3 gap-2">{photos.map((src, i) => <img key={i} src={src} alt={`${first}’s photo ${i + 1}`} className="aspect-square w-full rounded-xl object-cover" />)}</div>
        </section>
      )}

      {hosting.length > 0 && (
        <section className="mx-5 space-y-2">
          <h2 className="section-title">Hosting</h2>
          {hosting.map((d) => <DropRow key={d.id} drop={d} />)}
        </section>
      )}
      {going.length > 0 && (
        <section className="mx-5 space-y-2">
          <h2 className="section-title">Going to</h2>
          {going.map((d) => <DropRow key={d.id} drop={d} />)}
        </section>
      )}

      {theirPosts.length > 0 && (
        <section className="mx-5 space-y-2">
          <h2 className="section-title">Forum posts</h2>
          {theirPosts.map((x) => (
            <Link key={x.id} to={`/forum/${x.id}`} className="card block p-3">
              <p className="font-extrabold leading-snug">{x.title}</p>
              <p className="mt-0.5 text-xs font-bold text-muted">{timeAgo(x.at)} · {x.replies.length} {x.replies.length === 1 ? 'reply' : 'replies'}</p>
            </Link>
          ))}
        </section>
      )}

      <section className="mx-5 flex gap-3 pt-2">
        <Link to={`/emergency?report=${encodeURIComponent(p.name)}`} className="btn-ghost flex-1 text-sm"><Icon name="flag" size={16} /> Report</Link>
        <button className="btn-ghost flex-1 text-sm text-danger" disabled={blocked} onClick={() => { block(id); toast(`${p.name} blocked`); nav('/'); }}>
          <Icon name="ban" size={16} /> {blocked ? 'Blocked' : `Block ${first}`}
        </button>
      </section>
    </div>
  );
}
