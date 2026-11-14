import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { SEED_DROPS, SEED_MESSAGES } from '../data/mock';
import { MIN, formatStart, timeAgo } from '../lib/time';
import { classConflict, fmtClock } from '../lib/duke';
import { useNow } from '../lib/useNow';
import { fileToDataUrl } from '../lib/image';
import type { ChatMessage, Drop } from '../types';
import { DropCover } from '../components/DropCover';
import { VibeBadge } from '../components/VibeBadge';
import { CountdownPill } from '../components/CountdownPill';
import { Avatar, AvatarStack } from '../components/Avatar';
import { TagChip } from '../components/TagChip';
import { FullScreen } from '../components/FullScreen';
import { MapView, mapsLink, milesBetween } from '../components/MapView';
import { durationLabel } from '../components/DropCard';
import { Icon } from '../components/Icon';
import { useToast } from '../components/Toast';
import { ConfirmSheet } from '../components/ConfirmSheet';
import { checkText, flagMessage } from '../lib/moderation';

export default function DropDetail() {
  const { id = '' } = useParams();
  const { drops, priv, account, me, isJoined, spotsLeft, membersOf, join, leave, personById, state, block } = useStore();
  const toast = useToast();
  const nav = useNavigate();
  const now = useNow(10_000);
  const [checkinOpen, setCheckinOpen] = useState(false);
  const d = drops.find((x) => x.id === id);

  if (!d) {
    return (
      <div className="px-5 pt-10 text-center">
        <h1 className="text-xl font-extrabold">Drop not found</h1>
        <Link to="/" className="btn-primary mt-4">Back to drops</Link>
      </div>
    );
  }

  const isHost = d.hostId === me;
  const joined = isJoined(d.id);
  const left = spotsLeft(d);
  const full = left === 0 && !joined;
  const end = d.start + d.durationMin * MIN;
  const members = membersOf(d);
  const flagged = priv.flagged.includes(d.id);
  const checkedIn = priv.checkedIn.includes(d.id);
  const inWindow = now >= d.start - 30 * MIN && now <= end + 60 * MIN;
  const canCheckIn = joined && !checkedIn && !flagged && (priv.settings.demoMode || inWindow);
  const conflict = account ? classConflict(account.classes, d.start, end) : undefined;
  const photos = state.shared.photos[d.id] ?? [];

  const share = async () => {
    const text = `${d.title}: ${formatStart(d.start)} at ${d.place.name}. ${mapsLink(d.place.name, d.place.address)}`;
    try {
      if (navigator.share) await navigator.share({ title: d.title, text });
      else {
        await navigator.clipboard.writeText(text);
        toast('Time and location copied');
      }
    } catch {
      /* user cancelled */
    }
  };

  return (
    <div>
      <div className="relative mx-5 h-44 overflow-hidden rounded-3xl shadow-card">
        <DropCover category={d.category} image={d.image} alt={`Cover for ${d.title}`} iconSize={72} />
        <button className="icon-btn absolute left-3 top-3" aria-label="Go back" onClick={() => nav(-1)}><Icon name="back" /></button>
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-extrabold text-[#3E2E46]">{d.category}</span>
        <div className="absolute bottom-3 left-3"><CountdownPill start={d.start} durationMin={d.durationMin} /></div>
        <div className="absolute bottom-3 right-3"><VibeBadge vibe={d.vibe} /></div>
      </div>

      <div className="space-y-4 px-5 pt-4">
        <div>
          <h1 className="text-2xl font-extrabold leading-tight">{d.title}</h1>
          <div className="mt-2 flex flex-wrap gap-1.5">{d.tags.map((t) => <TagChip key={t} tag={t} size="sm" />)}</div>
        </div>

        {flagged && <div role="status" className="card border-l-4 border-gold p-4 text-sm"><b>Thanks, we’ll review this.</b> You flagged this drop as not matching its description.</div>}
        {conflict && <div className="rounded-2xl bg-gold/15 p-3 text-sm font-bold text-[#8A5A12] dark:text-gold">Heads up: this overlaps your {conflict.code} class ({fmtClock(conflict.start)}–{fmtClock(conflict.end)}).</div>}

        <dl className="card grid grid-cols-2 gap-3 p-4 text-sm">
          <Info icon="clock" label="When" value={formatStart(d.start)} />
          <Info icon="calendar" label="Length" value={durationLabel(d.durationMin)} />
          <Info icon="pin" label="Where" value={d.place.name} />
          <Info icon="users" label="Spots" value={full ? 'Full' : `${left} of ${d.capacity} left`} />
        </dl>

        <p className="leading-relaxed">{d.description}</p>

        <section aria-label="Location" className="space-y-2">
          <MapView lat={d.place.lat} lng={d.place.lng} label={d.place.name} />
          <a href={mapsLink(d.place.name, d.place.address)} target="_blank" rel="noreferrer" className="btn-ghost w-full">
            <Icon name="navigation" size={18} /> Directions to {d.place.name}
          </a>
        </section>

        <section className="card divide-y divide-line" aria-label="Hosts">
          {[d.hostId, ...d.coHostIds].map((pid, i) => {
            const p = personById(pid);
            return (
              <div key={pid} className="flex items-center gap-3 p-4">
                <Avatar id={pid} size={46} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">{i === 0 ? 'Host' : 'Co-host'}</p>
                  <p className="font-extrabold">{pid === me ? `You (${account?.firstName})` : <Link to={`/u/${pid}`} className="underline decoration-line underline-offset-2">{p?.name}</Link>} {p?.verified && <span className="ml-1 rounded bg-[#5B8DEF]/15 px-1 text-[10px] font-extrabold text-[#3F6FD8]">JMU verified</span>}</p>
                  {pid !== me && <p className="truncate text-sm text-muted">{p?.year} · {p?.major}</p>}
                </div>
                {pid !== me && (
                  <div className="flex flex-col items-end gap-1 text-xs font-bold text-muted">
                    <Link to={`/emergency?report=${encodeURIComponent(p?.name ?? '')}`} className="underline">Report</Link>
                    <button className="underline" onClick={() => { block(pid); toast(`${p?.name} blocked`); nav('/'); }}>Block</button>
                  </div>
                )}
              </div>
            );
          })}
        </section>

        <section aria-label="Members" className="flex items-center justify-between">
          <div>
            <h2 className="font-extrabold">Who’s going</h2>
            <p className="text-sm text-muted">{members.length + 1} {members.length ? 'people' : 'person'} including the host</p>
          </div>
          <AvatarStack ids={[d.hostId, ...members]} max={6} />
        </section>

        {isHost && <HostUpdateCard drop={d} />}
        {isHost && <CancelDrop drop={d} />}

        <div className="grid grid-cols-[1fr_auto] gap-2">
          {joined ? (
            isHost ? <span className="btn bg-surface2 text-muted">You’re hosting</span> : <button className="btn-ghost" onClick={() => { leave(d.id); toast('You left the drop. No worries!'); }}>Leave drop</button>
          ) : (
            <button className="btn-primary" disabled={full} onClick={() => { join(d.id); toast(`You joined ${d.title}`); }}>{full ? 'Full' : 'Join drop'}</button>
          )}
          <button className="btn-ghost !px-4" onClick={share} aria-label="Share this drop"><Icon name="share" size={18} /> Share</button>
        </div>

        {joined && (
          <button className="btn w-full border-2 border-dashed border-primary/50 text-primary" disabled={!canCheckIn} onClick={() => setCheckinOpen(true)}>
            <Icon name="camera" size={18} />
            {checkedIn ? 'Checked in' : flagged ? 'Check-in unavailable (under review)' : canCheckIn ? 'Check in at the drop' : 'Check-in opens 30 min before start'}
          </button>
        )}

        {photos.length > 0 && (
          <section aria-label="Photos">
            <h2 className="mb-2 font-extrabold">Photos</h2>
            <div className="grid grid-cols-3 gap-2">{photos.map((p, i) => <img key={i} src={p.photo} alt={`Photo from ${d.title}`} className="aspect-square w-full rounded-xl object-cover" />)}</div>
          </section>
        )}

        {joined ? <GroupChat drop={d} /> : <div className="card flex items-center gap-3 p-4 text-sm text-muted"><Icon name="lock" /> Join to see the group chat.</div>}
      </div>

      <CheckinFlow drop={d} open={checkinOpen} onClose={() => setCheckinOpen(false)} />
    </div>
  );
}

function Info({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div>
      <dt className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-muted"><Icon name={icon} size={14} />{label}</dt>
      <dd className="mt-0.5 font-bold">{value}</dd>
    </div>
  );
}

/** Lets the host take a drop down (posted by accident, plans changed). */
function CancelDrop({ drop }: { drop: Drop }) {
  const { deleteDrop, state } = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const joined = (state.shared.joins[drop.id] ?? []).length - 1;
  return (
    <>
      <button className="btn-ghost w-full text-danger" onClick={() => setOpen(true)}><Icon name="x" size={18} /> Cancel and take down this drop</button>
      <ConfirmSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Take down this drop?"
        body={`It’ll disappear from the feed${joined > 0 ? ` and the ${joined} ${joined === 1 ? 'person' : 'people'} who joined will lose it` : ''}. The group chat and photos go with it.`}
        confirmLabel="Take it down"
        onConfirm={() => { deleteDrop(drop.id); toast('Drop taken down'); nav('/', { replace: true }); }}
      />
    </>
  );
}

function HostUpdateCard({ drop }: { drop: Drop }) {
  const { priv, setUpdatePhoto } = useStore();
  const toast = useToast();
  const photo = priv.updatePhotos[drop.id];
  return (
    <section className="card border-l-4 border-gold p-4">
      <h2 className="font-extrabold">Host reminder</h2>
      <p className="mt-1 text-sm text-muted">Post an update photo within 30 minutes of the start so your group knows it’s happening as described.</p>
      {photo && <img src={photo} alt="Your host update" className="mt-3 h-40 w-full rounded-xl object-cover" />}
      <label className="btn-ghost mt-3 w-full cursor-pointer">
        <Icon name="camera" size={18} /> {photo ? 'Replace update photo' : 'Upload update photo'}
        <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          try {
            setUpdatePhoto(drop.id, await fileToDataUrl(f));
            toast('Update photo posted');
          } catch {
            toast('Could not read that photo');
          }
        }} />
      </label>
    </section>
  );
}

function GroupChat({ drop }: { drop: Drop }) {
  const { state, priv, me, personById, sendChat, deleteChat } = useStore();
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const seed = useMemo<ChatMessage[]>(() => {
    if (!SEED_DROPS.some((s) => s.id === drop.id)) return [];
    const list = SEED_MESSAGES[drop.id] ?? SEED_MESSAGES._default;
    return list.map((m, i) => ({ id: `seed-${i}`, authorId: m.authorId === 'host' ? drop.hostId : (drop.memberIds[Number(m.authorId.slice(1))] ?? drop.hostId), text: m.text, at: Date.now() - m.minsAgo * MIN }));
  }, [drop]);
  const live = state.shared.chats[drop.id] ?? [];
  const all = [...seed, ...live].filter((m) => !priv.blocked.includes(m.authorId));
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [live.length]);

  return (
    <section className="card overflow-hidden" aria-label="Group chat">
      <h2 className="flex items-center gap-2 border-b border-line px-4 py-3 font-extrabold"><Icon name="forum" size={18} /> Group chat</h2>
      <div className="max-h-72 space-y-3 overflow-y-auto px-4 py-3">
        {all.length === 0 && <p className="text-center text-sm text-muted">Say hi to your group</p>}
        {all.map((m) => {
          const mine = m.authorId === me;
          return (
            <div key={m.id} className={`flex items-end gap-2 ${mine ? 'flex-row-reverse' : ''}`}>
              <Avatar id={m.authorId} size={28} ring={false} />
              <div className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${mine ? 'rounded-br-md bg-primary text-onprimary' : 'rounded-bl-md bg-surface2'}`}>
                {!mine && <p className="text-[11px] font-extrabold opacity-70">{personById(m.authorId)?.name}</p>}
                <p>{m.text}</p>
                <p className="mt-0.5 flex gap-2 text-[10px] opacity-70">{timeAgo(m.at)}{mine && !m.id.startsWith('seed-') && <button className="font-bold underline" onClick={() => deleteChat(drop.id, m.id)} aria-label="Unsend message">Unsend</button>}</p>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <form className="flex gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; const flag = checkText(text); if (flag) return setError(flagMessage(flag)); setError(''); sendChat(drop.id, text.trim()); setText(''); }}>
        <label htmlFor="chat" className="sr-only">Message</label>
        <input id="chat" className="input !rounded-full" placeholder="Message the group…" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn-primary !h-11 !w-11 shrink-0 !px-0" aria-label="Send" disabled={!text.trim()}><Icon name="send" size={18} /></button>
      </form>
      {error && <p role="alert" className="mx-3 mb-3 rounded-xl bg-danger/10 p-3 text-sm font-bold text-danger">{error}</p>}
    </section>
  );
}

type Step = 'locate' | 'locating' | 'match' | 'flagged' | 'photo' | 'done';

function CheckinFlow({ drop, open, onClose }: { drop: Drop; open: boolean; onClose: () => void }) {
  const { flagDrop, completeCheckin } = useStore();
  const [step, setStep] = useState<Step>('locate');
  const [where, setWhere] = useState('');
  const [photo, setPhoto] = useState<string>();
  const [err, setErr] = useState('');

  useEffect(() => {
    if (open) {
      setStep('locate');
      setPhoto(undefined);
      setErr('');
      setWhere('');
    }
  }, [open]);

  const locate = () => {
    setStep('locating');
    const done = (msg: string) => {
      setWhere(msg);
      setStep('match');
    };
    // Use real GPS when allowed; the demo still continues if it's denied or slow.
    const fallback = window.setTimeout(() => done('Location confirmed'), 2500);
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        window.clearTimeout(fallback);
        const mi = milesBetween({ lat: pos.coords.latitude, lng: pos.coords.longitude }, drop.place);
        done(mi < 0.2 ? 'You’re at the spot' : `You’re about ${mi < 10 ? mi.toFixed(1) : Math.round(mi)} mi away (demo: checking in anyway)`);
      },
      () => {
        window.clearTimeout(fallback);
        done('Location confirmed');
      },
      { timeout: 2200, maximumAge: 60000 },
    );
  };

  const progress = { locate: 0, locating: 0, match: 1, flagged: 1, photo: 2, done: 3 }[step];
  const footer =
    step === 'locate' || step === 'locating' ? (
      <button className="btn-primary w-full text-lg" disabled={step === 'locating'} onClick={locate}>{step === 'locating' ? 'Checking location…' : 'I’m here'}</button>
    ) : step === 'match' ? (
      <div className="grid grid-cols-2 gap-3">
        <button className="btn-ghost" onClick={() => { flagDrop(drop.id); setStep('flagged'); }}>No</button>
        <button className="btn-primary" onClick={() => setStep('photo')}>Yes</button>
      </div>
    ) : step === 'photo' ? (
      <div className="grid grid-cols-[auto_1fr] gap-2">
        <button className="btn-ghost" onClick={() => { completeCheckin(drop.id); setStep('done'); }}>Skip</button>
        <button className="btn-primary" disabled={!photo} onClick={() => { completeCheckin(drop.id, photo); setStep('done'); }}>Post photo</button>
      </div>
    ) : (
      <button className="btn-primary w-full" onClick={onClose}>Done</button>
    );

  return (
    <FullScreen open={open} onClose={onClose} title="Check in" footer={footer}>
      <ol className="mb-6 flex gap-1.5" aria-label="Progress">
        {[0, 1, 2].map((i) => <li key={i} className={`h-1.5 flex-1 rounded-full ${i <= progress ? 'bg-primary' : 'bg-line'}`} />)}
      </ol>

      {(step === 'locate' || step === 'locating') && (
        <div className="text-center">
          <MapView lat={drop.place.lat} lng={drop.place.lng} label={drop.place.name} height={220} />
          <h3 className="mt-5 text-xl font-extrabold">{step === 'locating' ? 'Checking your location…' : 'Confirm you’re at the spot'}</h3>
          <p className="mt-1 text-muted">{drop.place.name}</p>
        </div>
      )}

      {step === 'match' && (
        <div className="pt-6 text-center">
          <p className="mx-auto w-fit rounded-full bg-good/15 px-3 py-1 text-sm font-extrabold text-good">{where}</p>
          <h3 className="mt-5 text-2xl font-extrabold">Is this the drop that was described?</h3>
          <p className="mt-2 text-muted">“{drop.title}” at {drop.place.name}</p>
        </div>
      )}

      {step === 'flagged' && (
        <div className="pt-6 text-center">
          <Icon name="shield" size={48} className="mx-auto text-primary" />
          <h3 className="mt-3 text-xl font-extrabold">Thanks, we’ll review this.</h3>
          <p className="mt-1 text-muted">You did the right thing. If you ever feel unsafe, leave and use the shield button for help.</p>
          <Link to="/emergency" className="btn-ghost mt-5" onClick={onClose}>Get help</Link>
        </div>
      )}

      {step === 'photo' && (
        <div>
          <h3 className="text-center text-xl font-extrabold">Snap a group photo</h3>
          <p className="mt-1 text-center text-sm text-muted">It’s added to the drop and your profile. Ask before including anyone!</p>
          <label className="mt-4 flex aspect-[4/3] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-primary/50 bg-surface2 text-muted">
            {photo ? <img src={photo} alt="Your group photo preview" className="h-full w-full object-cover" /> : (<><Icon name="camera" size={40} /><span className="mt-2 font-bold">Take or upload a photo</span></>)}
            <input type="file" accept="image/*" capture="environment" className="sr-only" aria-label="Group photo" onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                setPhoto(await fileToDataUrl(f));
                setErr('');
              } catch {
                setErr('Could not read that photo. Try another one.');
              }
            }} />
          </label>
          {err && <p role="alert" className="mt-2 text-sm font-bold text-danger">{err}</p>}
        </div>
      )}

      {step === 'done' && (
        <div className="pt-8 text-center">
          <div className="animate-pop mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-good/15 text-good"><Icon name="check" size={48} strokeWidth={3} /></div>
          <h3 className="mt-4 text-xl font-extrabold">You’re checked in!</h3>
          <p className="mt-1 text-muted">Nice work showing up. Have fun out there.</p>
        </div>
      )}
    </FullScreen>
  );
}
