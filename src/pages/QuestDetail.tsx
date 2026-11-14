import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { SEED_MESSAGES, personById } from '../data/mock';
import { MIN, formatStart, timeAgo } from '../lib/time';
import { useNow } from '../lib/useNow';
import { fileToDataUrl } from '../lib/image';
import type { ChatMessage, Quest } from '../types';
import { QuestArt } from '../components/QuestArt';
import { LevelBadge } from '../components/LevelBadge';
import { CountdownPill } from '../components/CountdownPill';
import { Avatar, AvatarStack } from '../components/Avatar';
import { KindLabel, OfficialBadge, VerifiedBadge } from '../components/Badges';
import { TagChip } from '../components/TagChip';
import { Sheet } from '../components/Sheet';
import { Icon } from '../components/Icon';
import { useToast } from '../components/Toast';

export default function QuestDetail() {
  const { id = '' } = useParams();
  const { quests, state, isJoined, spotsLeft, join, leave } = useStore();
  const toast = useToast();
  const nav = useNavigate();
  const now = useNow(10_000);
  const [checkinOpen, setCheckinOpen] = useState(false);
  const q = quests.find((x) => x.id === id);

  if (!q) {
    return (
      <div className="px-5 pt-10 text-center">
        <p className="text-5xl" aria-hidden>🧭</p>
        <h1 className="mt-3 text-xl font-extrabold">Quest not found</h1>
        <Link to="/" className="btn-primary mt-4">Back to quests</Link>
      </div>
    );
  }

  const host = personById(q.hostId);
  const isHost = q.hostId === 'me';
  const joined = isJoined(q.id);
  const left = spotsLeft(q);
  const full = left === 0 && !joined;
  const end = q.start + q.durationMin * MIN;
  const members = joined ? ['me', ...q.memberIds] : q.memberIds;
  const flagged = state.flagged.includes(q.id);
  const checkedIn = state.checkedIn.includes(q.id);
  const inWindow = now >= q.start - 30 * MIN && now <= end + 60 * MIN;
  const canCheckIn = joined && !checkedIn && !flagged && (state.settings.demoMode || inWindow);

  const share = async () => {
    const text = `${q.title}: ${formatStart(q.start)} at ${q.location}${q.address ? ` (${q.address})` : ''}. Find me on SideQuest!`;
    try {
      await navigator.clipboard.writeText(text);
      toast('Quest time and location copied', '📋');
    } catch {
      toast('Copy failed. Long-press to copy instead.', '⚠️');
    }
  };

  return (
    <div>
      <div className="relative mx-5 h-52 overflow-hidden rounded-3xl shadow-card">
        <QuestArt emoji={q.emoji} art={q.art} image={q.image} alt={`Cover for ${q.title}`} className="[&>span]:text-7xl" />
        <button className="icon-btn absolute left-3 top-3" aria-label="Go back" onClick={() => nav(-1)}>
          <Icon name="back" />
        </button>
        <div className="absolute right-3 top-3 flex gap-1.5">
          {q.official && <OfficialBadge />}
          <KindLabel kind={q.kind} />
        </div>
        <div className="absolute bottom-3 left-3"><CountdownPill start={q.start} durationMin={q.durationMin} /></div>
        <div className="absolute bottom-3 right-3"><LevelBadge level={q.level} /></div>
      </div>

      <div className="space-y-4 px-5 pt-4">
        <div>
          <h1 className="text-2xl font-extrabold leading-tight">{q.title}</h1>
          <div className="mt-2 flex flex-wrap gap-1.5">{q.tags.map((t) => <TagChip key={t} tag={t} size="sm" />)}</div>
        </div>

        {flagged && (
          <div role="status" className="card border-l-4 border-gold p-4 text-sm">
            <b>Thanks, we’ll review this.</b> You flagged this quest as not matching its description. Our team will take a look.
          </div>
        )}

        <dl className="card grid grid-cols-2 gap-3 p-4 text-sm">
          <Info icon="clock" label="When" value={formatStart(q.start)} />
          <Info icon="clock" label="Length" value={q.durationMin >= 60 ? `${Math.floor(q.durationMin / 60)}h${q.durationMin % 60 ? ` ${q.durationMin % 60}m` : ''}` : `${q.durationMin} min`} />
          <Info icon="pin" label="Meet at" value={q.location} />
          <Info icon="users" label="Spots" value={full ? 'Full' : `${left} of ${q.capacity} left`} />
        </dl>

        <p className="leading-relaxed">{q.description}</p>

        <MapPlaceholder label={q.address ?? q.location} />

        <section className="card flex items-center gap-3 p-4" aria-label="Host">
          {isHost ? <Avatar id="me" size={48} /> : <Avatar id={q.hostId} size={48} />}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Hosted by</p>
            <p className="flex items-center gap-1 font-extrabold">{isHost ? `You (${state.user.firstName})` : host?.name} {host?.verified && <VerifiedBadge />}</p>
            {!isHost && <p className="text-sm text-muted">{host?.year} · {host?.major}</p>}
          </div>
          {!isHost && !q.official && (
            <Link to={`/emergency?report=${encodeURIComponent(host?.name ?? '')}`} className="text-xs font-bold text-muted underline">Report</Link>
          )}
        </section>

        <section aria-label="Members" className="flex items-center justify-between">
          <div>
            <h2 className="font-extrabold">Who’s going</h2>
            <p className="text-sm text-muted">{members.length} {members.length === 1 ? 'person' : 'people'}</p>
          </div>
          <AvatarStack ids={members} max={6} />
        </section>

        {isHost && <HostUpdateCard quest={q} />}

        <div className="grid grid-cols-[1fr_auto] gap-2">
          {joined ? (
            isHost ? (
              <span className="btn bg-surface2 text-muted">You’re hosting 👑</span>
            ) : (
              <button className="btn-ghost" onClick={() => { leave(q.id); toast('You left the quest. No worries!', '👋'); }}>Leave quest</button>
            )
          ) : (
            <button className="btn-primary" disabled={full} onClick={() => { join(q.id); toast(`You joined ${q.title}!`, '🎉'); }}>
              {full ? 'Full' : 'Join quest'}
            </button>
          )}
          <button className="btn-ghost !px-4" onClick={share} aria-label="Share my quest">
            <Icon name="share" size={18} /> Share
          </button>
        </div>

        {joined && (
          <button className="btn w-full border-2 border-dashed border-primary/50 text-primary" disabled={!canCheckIn} onClick={() => setCheckinOpen(true)}>
            <Icon name="camera" size={18} />
            {checkedIn ? 'Checked in, stamp earned ✓' : flagged ? 'Check-in unavailable (under review)' : canCheckIn ? 'Check in at the quest' : 'Check-in opens 30 min before start'}
          </button>
        )}

        {joined ? (
          <GroupChat quest={q} />
        ) : (
          <div className="card flex items-center gap-3 p-4 text-sm text-muted">
            <Icon name="lock" /> Join to see the group chat.
          </div>
        )}
      </div>

      <CheckinFlow quest={q} open={checkinOpen} onClose={() => setCheckinOpen(false)} />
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

function MapPlaceholder({ label }: { label: string }) {
  return (
    <div className="relative h-36 overflow-hidden rounded-2xl border border-line bg-[#E4EEDB] dark:bg-[#26332a]" role="img" aria-label={`Map placeholder for ${label}`}>
      <svg aria-hidden className="pixel absolute inset-0 h-full w-full" viewBox="0 0 200 72" preserveAspectRatio="xMidYMid slice">
        <g fill="#FFFFFF" opacity=".7">
          <rect x="0" y="30" width="200" height="6" />
          <rect x="70" y="0" width="6" height="72" />
          <rect x="140" y="0" width="5" height="72" />
          <rect x="0" y="58" width="200" height="4" />
        </g>
        <g fill="#B9D3A8"><rect x="10" y="6" width="40" height="18" /><rect x="84" y="40" width="46" height="14" /><rect x="152" y="6" width="36" height="20" /></g>
        <g fill="#C8B6D8"><rect x="84" y="8" width="20" height="14" /><rect x="110" y="10" width="22" height="12" /><rect x="10" y="40" width="24" height="12" /></g>
        <rect x="160" y="38" width="30" height="14" fill="#A9CBE6" />
      </svg>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full text-danger drop-shadow"><Icon name="pin" size={34} strokeWidth={2.5} /></div>
      <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#3E2E46]">{label}</span>
    </div>
  );
}

function HostUpdateCard({ quest }: { quest: Quest }) {
  const { state, setUpdatePhoto } = useStore();
  const toast = useToast();
  const photo = state.updatePhotos[quest.id];
  return (
    <section className="card border-l-4 border-gold p-4">
      <h2 className="flex items-center gap-2 font-extrabold"><span aria-hidden>⏰</span> Host reminder</h2>
      <p className="mt-1 text-sm text-muted">Upload an update photo within 30 minutes of the start so your group knows it’s happening as described.</p>
      {photo ? (
        <img src={photo} alt="Your host update" className="mt-3 h-40 w-full rounded-xl object-cover" />
      ) : null}
      <label className="btn-ghost mt-3 w-full cursor-pointer">
        <Icon name="camera" size={18} /> {photo ? 'Replace update photo' : 'Upload update photo'}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            try {
              setUpdatePhoto(quest.id, await fileToDataUrl(f));
              toast('Update photo posted', '📸');
            } catch {
              toast('Could not read that photo', '⚠️');
            }
          }}
        />
      </label>
    </section>
  );
}

function GroupChat({ quest }: { quest: Quest }) {
  const { state, sendMessage } = useStore();
  const [text, setText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const seed = useMemo<ChatMessage[]>(() => {
    if (quest.custom) return [];
    const list = SEED_MESSAGES[quest.id] ?? SEED_MESSAGES._default;
    return list.map((m, i) => ({
      id: `seed-${i}`,
      authorId: m.authorId === 'host' ? quest.hostId : (quest.memberIds[Number(m.authorId.slice(1))] ?? quest.hostId),
      text: m.text,
      at: Date.now() - m.minsAgo * MIN,
    }));
  }, [quest]);
  const mine = state.messages[quest.id] ?? [];
  const all = [...seed, ...mine].filter((m) => !state.blocked.includes(m.authorId));

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [mine.length]);

  return (
    <section className="card overflow-hidden" aria-label="Group chat">
      <h2 className="flex items-center gap-2 border-b border-line px-4 py-3 font-extrabold"><Icon name="forum" size={18} /> Group chat</h2>
      <div className="max-h-72 space-y-3 overflow-y-auto px-4 py-3">
        {all.length === 0 && <p className="text-center text-sm text-muted">Say hi to your group 👋</p>}
        {all.map((m) => {
          const me = m.authorId === 'me';
          return (
            <div key={m.id} className={`flex items-end gap-2 ${me ? 'flex-row-reverse' : ''}`}>
              <Avatar id={m.authorId} size={28} ring={false} />
              <div className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${me ? 'rounded-br-md bg-primary text-onprimary' : 'rounded-bl-md bg-surface2'}`}>
                {!me && <p className="text-[11px] font-extrabold opacity-70">{personById(m.authorId)?.name}</p>}
                <p>{m.text}</p>
                <p className="mt-0.5 text-[10px] opacity-60">{timeAgo(m.at)}</p>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <form
        className="flex gap-2 border-t border-line p-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          sendMessage(quest.id, text.trim());
          setText('');
        }}
      >
        <label htmlFor="chat" className="sr-only">Message</label>
        <input id="chat" className="input !rounded-full" placeholder="Message the group…" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn-primary !h-11 !w-11 !px-0" aria-label="Send" disabled={!text.trim()}><Icon name="send" size={18} /></button>
      </form>
    </section>
  );
}

function CheckinFlow({ quest, open, onClose }: { quest: Quest; open: boolean; onClose: () => void }) {
  const { flagQuest, completeQuest } = useStore();
  const nav = useNavigate();
  const [step, setStep] = useState<'locate' | 'locating' | 'match' | 'flagged' | 'photo' | 'done'>('locate');
  const [photo, setPhoto] = useState<string>();
  const [err, setErr] = useState('');

  useEffect(() => {
    if (open) {
      setStep('locate');
      setPhoto(undefined);
      setErr('');
    }
  }, [open]);

  return (
    <Sheet open={open} onClose={onClose} title="Quest check-in">
      <ol className="mb-5 flex gap-1.5" aria-label="Progress">
        {['locate', 'match', 'photo'].map((s, i) => {
          const order = { locate: 0, locating: 0, match: 1, flagged: 1, photo: 2, done: 3 }[step];
          return <li key={s} className={`h-1.5 flex-1 rounded-full ${i <= order ? 'bg-primary' : 'bg-line'}`} />;
        })}
      </ol>

      {(step === 'locate' || step === 'locating') && (
        <div className="text-center">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-lav/40 text-5xl" aria-hidden>
            <span className={step === 'locating' ? 'animate-floaty' : ''}>📍</span>
          </div>
          <h3 className="mt-4 text-xl font-extrabold">{step === 'locating' ? 'Checking your location…' : 'Confirm you’re at the spot'}</h3>
          <p className="mt-1 text-muted">{quest.location}</p>
          <button
            className="btn-primary mt-6 w-full"
            disabled={step === 'locating'}
            onClick={() => {
              setStep('locating');
              window.setTimeout(() => setStep('match'), 1100);
            }}
          >
            {step === 'locating' ? 'Locating…' : 'I’m here'}
          </button>
        </div>
      )}

      {step === 'match' && (
        <div className="text-center">
          <p className="mx-auto w-fit rounded-full bg-good/15 px-3 py-1 text-sm font-extrabold text-good">✓ You’re at the spot</p>
          <h3 className="mt-4 text-xl font-extrabold">Is this the event that was described?</h3>
          <p className="mt-1 text-sm text-muted">“{quest.title}” at {quest.location}</p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button className="btn-ghost" onClick={() => { flagQuest(quest.id); setStep('flagged'); }}>No</button>
            <button className="btn-primary" onClick={() => setStep('photo')}>Yes</button>
          </div>
        </div>
      )}

      {step === 'flagged' && (
        <div className="text-center">
          <p className="text-5xl" aria-hidden>🛡️</p>
          <h3 className="mt-3 text-xl font-extrabold">Thanks, we’ll review this.</h3>
          <p className="mt-1 text-muted">You did the right thing. If you ever feel unsafe, leave and use the shield button for help.</p>
          <div className="mt-6 grid gap-2">
            <Link to="/emergency" className="btn-ghost" onClick={onClose}>Get help</Link>
            <button className="btn-primary" onClick={onClose}>Done</button>
          </div>
        </div>
      )}

      {step === 'photo' && (
        <div>
          <h3 className="text-center text-xl font-extrabold">Snap a group photo 📸</h3>
          <p className="mt-1 text-center text-sm text-muted">It becomes your Passport stamp. Ask before including anyone!</p>
          <label className="mt-4 flex aspect-[4/3] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-primary/50 bg-surface2 text-muted">
            {photo ? (
              <img src={photo} alt="Your group photo preview" className="h-full w-full object-cover" />
            ) : (
              <>
                <Icon name="camera" size={40} />
                <span className="mt-2 font-bold">Take or upload a photo</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              aria-label="Group photo"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  setPhoto(await fileToDataUrl(f));
                  setErr('');
                } catch {
                  setErr('Could not read that photo. Try another one.');
                }
              }}
            />
          </label>
          {err && <p role="alert" className="mt-2 text-sm font-bold text-danger">{err}</p>}
          <div className="mt-4 grid grid-cols-[auto_1fr] gap-2">
            <button className="btn-ghost" onClick={() => { completeQuest(quest); setStep('done'); }}>Skip</button>
            <button className="btn-primary" disabled={!photo} onClick={() => { completeQuest(quest, photo); setStep('done'); }}>Add stamp</button>
          </div>
        </div>
      )}

      {step === 'done' && (
        <div className="text-center">
          <div className="animate-pop mx-auto flex h-28 w-28 items-center justify-center rounded-full border-4 border-dashed border-gold bg-surface text-5xl" aria-hidden>{quest.emoji}</div>
          <h3 className="mt-4 text-xl font-extrabold">Stamp added to your Passport!</h3>
          <p className="mt-1 text-muted">Quest complete. Nice work showing up. 💜</p>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <button className="btn-ghost" onClick={onClose}>Close</button>
            <button className="btn-primary" onClick={() => { onClose(); nav('/passport'); }}>View Passport</button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
