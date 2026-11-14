import { Link } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { classesOn } from '../lib/duke';
import { fmtClassTime } from '../lib/classes';
import { fileToDataUrl } from '../lib/image';
import { DropRow } from '../components/DropCard';
import { Icon } from '../components/Icon';
import { useToast } from '../components/Toast';

export default function Profile() {
  const { account, updateAccount, drops, isJoined, me } = useStore();
  const toast = useToast();
  if (!account) return null;
  const hosting = drops.filter((d) => d.hostId === me);
  const going = drops.filter((d) => d.hostId !== me && isJoined(d.id) && d.start + d.durationMin * 60000 > Date.now());
  const today = classesOn(account.classes, Date.now());

  const upload = async (file: File | undefined, kind: 'pfp' | 'photo') => {
    if (!file) return;
    try {
      if (kind === 'pfp') {
        updateAccount({ pfp: await fileToDataUrl(file, 240, 0.8) });
        toast('Profile photo updated');
      } else {
        updateAccount({ photos: [await fileToDataUrl(file, 720), ...account.photos].slice(0, 24) });
        toast('Photo added');
      }
    } catch {
      toast('Could not read that photo');
    }
  };

  return (
    <div className="space-y-6 pb-4">
      <section className="px-5 pt-2 text-center">
        <label className="relative mx-auto block h-28 w-28 cursor-pointer" aria-label="Change profile photo">
          {account.pfp ? (
            <img src={account.pfp} alt={`${account.firstName}’s profile photo`} className="h-28 w-28 rounded-full object-cover ring-4 ring-surface" />
          ) : (
            <span className="flex h-28 w-28 items-center justify-center rounded-full text-4xl font-extrabold text-[#3E2E46] ring-4 ring-surface" style={{ background: account.color }}>
              {account.firstName[0]}{account.lastName[0]}
            </span>
          )}
          <span className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-onprimary shadow-soft"><Icon name="camera" size={18} /></span>
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files?.[0], 'pfp')} />
        </label>
        <h1 className="mt-3 text-2xl font-extrabold">{account.firstName} {account.lastName}</h1>
        <p className="text-muted">{account.year} · {account.major}{account.pronouns ? ` · ${account.pronouns}` : ''}</p>
        <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#5B8DEF]/15 px-2.5 py-0.5 text-xs font-extrabold text-[#3F6FD8]"><Icon name="check" size={12} strokeWidth={3} /> Verified JMU student</p>
        {account.bio && <p className="mx-auto mt-3 max-w-xs">{account.bio}</p>}
        <div className="mt-3 flex flex-wrap justify-center gap-x-2 text-sm font-bold text-primary">{account.interests.map((t) => <span key={t}>#{t}</span>)}</div>
        <Link to="/settings" className="btn-ghost mt-4 !min-h-[40px] text-sm"><Icon name="pencil" size={16} /> Edit profile</Link>
      </section>

      <section className="mx-5" aria-labelledby="classes">
        <div className="mb-2 flex items-end justify-between">
          <h2 id="classes" className="section-title">Classes</h2>
          <Link to="/settings#classes" className="text-sm font-bold text-primary underline">Edit</Link>
        </div>
        {account.classes.length ? (
          <ul className="card divide-y divide-line">
            {account.classes.map((c) => {
              const now = today.includes(c);
              return (
                <li key={c.code} className="flex items-center gap-3 p-3">
                  <span className={`h-10 w-1.5 rounded-full ${now ? 'bg-gold' : 'bg-lav'}`} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block font-extrabold">{c.code}{now && <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-[11px] text-[#8A5A12] dark:text-gold">Today</span>}</span>
                    <span className="block text-sm text-muted">{fmtClassTime(c)}</span>
                    {c.professor && <span className="block truncate text-xs text-muted">{c.professor}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="card p-4 text-sm text-muted">No classes added yet. <Link to="/settings#classes" className="font-bold text-primary underline">Add your classes</Link> so Duke can plan around them.</p>
        )}
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted"><Icon name="lock" size={12} /> Only you can see your classes.</p>
      </section>

      <section className="mx-5" aria-labelledby="photos">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="photos" className="section-title">Photos</h2>
          <label className="btn-ghost !min-h-[36px] cursor-pointer !px-3 text-sm"><Icon name="plus" size={16} /> Add<input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files?.[0], 'photo')} /></label>
        </div>
        {account.photos.length ? (
          <div className="grid grid-cols-3 gap-2">{account.photos.map((p, i) => <img key={i} src={p} alt={`Photo ${i + 1}`} className="aspect-square w-full rounded-xl object-cover" />)}</div>
        ) : (
          <p className="card p-4 text-sm text-muted">No photos yet. Group photos from drops you check in to show up here too.</p>
        )}
      </section>

      {hosting.length > 0 && (
        <section className="mx-5 space-y-2">
          <h2 className="section-title">Hosting</h2>
          {hosting.map((d) => <DropRow key={d.id} drop={d} />)}
        </section>
      )}
      <section className="mx-5 space-y-2">
        <h2 className="section-title">Going to</h2>
        {going.length ? going.map((d) => <DropRow key={d.id} drop={d} />) : <p className="card p-4 text-sm text-muted">Nothing yet. <Link to="/" className="font-bold text-primary underline">Find a drop</Link></p>}
      </section>
    </div>
  );
}
