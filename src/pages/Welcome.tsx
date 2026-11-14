import { useEffect, useState, type ReactNode } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { GOALS, HOUSING, MAJORS, TAG_GROUPS, YEARS, scheduleFor } from '../data/mock';
import { fmtClock } from '../lib/duke';
import { fileToDataUrl } from '../lib/image';
import type { Vibe } from '../types';
import { PixelScene, SpeechBubble } from '../components/PixelScene';
import { TagChip } from '../components/TagChip';
import { TagAdder } from '../components/TagAdder';
import { Avatar } from '../components/Avatar';
import { Logo } from '../components/Logo';
import { Icon } from '../components/Icon';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const STEPS = 11;

export default function Welcome() {
  const { account, state, createAccount, switchAccount } = useStore();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [verifying, setVerifying] = useState<'idle' | 'sending' | 'code' | 'checking' | 'done'>('idle');
  const [syncing, setSyncing] = useState(true);
  const [f, setF] = useState({
    firstName: '',
    lastName: '',
    email: '',
    code: '',
    year: 'First-year',
    major: 'Undeclared',
    pronouns: '',
    bio: '',
    pfp: undefined as string | undefined,
    housing: '',
    transport: '',
    interests: [] as string[],
    vibes: [] as Vibe[],
    groupSize: '',
    battery: '',
    freeTimes: [] as string[],
    goals: [] as string[],
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }));
  const toggle = <K extends 'interests' | 'vibes' | 'freeTimes' | 'goals'>(k: K, v: string) =>
    setF((s) => ({ ...s, [k]: (s[k] as string[]).includes(v) ? (s[k] as string[]).filter((x) => x !== v) : [...(s[k] as string[]), v] }));

  useEffect(() => {
    if (step !== 3) return;
    setSyncing(true);
    const t = window.setTimeout(() => setSyncing(false), 1400);
    return () => window.clearTimeout(t);
  }, [step]);

  if (account) return <Navigate to="/" replace />;

  const emailOk = /^[a-z0-9._-]+@(dukes\.)?jmu\.edu$/i.test(f.email.trim());
  const existing = Object.values(state.accounts);
  const custom = f.interests.filter((t) => !TAG_GROUPS.some((g) => g.tags.includes(t)));
  const next = () => setStep((s) => s + 1);
  const finish = () => {
    createAccount({
      firstName: f.firstName.trim(),
      lastName: f.lastName.trim(),
      email: f.email.trim().toLowerCase(),
      year: f.year,
      major: f.major,
      housing: f.housing,
      transport: f.transport,
      pronouns: f.pronouns.trim(),
      bio: f.bio.trim(),
      pfp: f.pfp,
      interests: f.interests,
      vibes: f.vibes,
      groupSize: f.groupSize,
      freeTimes: f.freeTimes,
      goals: f.goals,
      battery: f.battery,
      classes: scheduleFor(f.major),
      syncedAt: Date.now(),
    });
    nav('/duke', { replace: true });
  };

  const footer = (label: string, enabled: boolean, onClick: () => void = next) => (
    <div className="mt-auto pt-8">
      <button className="btn-primary w-full text-lg" disabled={!enabled} onClick={onClick}>{label}</button>
      {step > 0 && <button className="mt-2 min-h-[44px] w-full text-sm font-bold text-muted" onClick={() => setStep((s) => s - 1)}>Back</button>}
    </div>
  );

  return (
    <div className="phone">
      <div key={step} className="animate-pageIn flex flex-1 flex-col px-5 pb-8 pt-[max(env(safe-area-inset-top),20px)]">
        <div className="mb-4 flex items-center justify-between">
          <Logo height={step === 0 ? 56 : 40} />
          {step > 0 && (
            <div className="h-2 w-28 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS} aria-valuenow={step} aria-label={`Step ${step} of ${STEPS - 1}`}>
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(step / (STEPS - 1)) * 100}%` }} />
            </div>
          )}
        </div>

        {step === 0 && (
          <>
            <div className="-mx-5">
              <PixelScene height={290}>
                <div className="absolute left-1/2 top-10 -translate-x-1/2">
                  <SpeechBubble className="text-lg">Scanned at FROG week?<br />Let’s go!</SpeechBubble>
                </div>
              </PixelScene>
            </div>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight">Find your people,<br />one drop at a time.</h1>
            <p className="mt-2 text-muted">Small plans with other Dukes. Real people, zero pressure.</p>
            {existing.length > 0 && (
              <div className="mt-6">
                <p className="label">Continue as</p>
                <div className="space-y-2">
                  {existing.map((a) => (
                    <button key={a.id} onClick={() => switchAccount(a.id)} className="card flex w-full items-center gap-3 p-3 text-left">
                      <Avatar id={a.id} size={40} ring={false} link={false} />
                      <span className="flex-1"><span className="block font-extrabold">{a.firstName} {a.lastName}</span><span className="block text-xs text-muted">{a.email}</span></span>
                      <Icon name="chevron" className="text-muted" />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {footer('Create my account', true)}
          </>
        )}

        {step === 1 && (
          <Q title="Let’s get you verified" sub="Only JMU students can join drops. That keeps it safe and local.">
            <div className="grid grid-cols-2 gap-3">
              <Input id="fn" label="First name" value={f.firstName} onChange={(v) => set('firstName', v)} autoComplete="given-name" />
              <Input id="ln" label="Last name" value={f.lastName} onChange={(v) => set('lastName', v)} autoComplete="family-name" />
            </div>
            <Input id="em" label="JMU email" type="email" placeholder="dukedog@dukes.jmu.edu" value={f.email} onChange={(v) => { set('email', v); setVerifying('idle'); }} autoComplete="email" />
            {f.email && !emailOk && <p className="text-sm font-bold text-danger">Use your @dukes.jmu.edu email.</p>}
            {verifying === 'idle' && (
              <button className="btn w-full bg-jmu text-white" disabled={!emailOk || !f.firstName.trim()} onClick={() => { setVerifying('sending'); setTimeout(() => setVerifying('code'), 900); }}>
                Verify with JMU
              </button>
            )}
            {verifying === 'sending' && <p className="text-center font-bold text-muted">Sending a code to {f.email}…</p>}
            {(verifying === 'code' || verifying === 'checking') && (
              <div className="card space-y-3 p-4">
                <p className="text-sm">We sent a 6-digit code to <b>{f.email}</b>. <span className="text-muted">(Demo: any 6 digits work.)</span></p>
                <Input id="code" label="Verification code" inputMode="numeric" placeholder="123456" value={f.code} onChange={(v) => set('code', v.replace(/\D/g, '').slice(0, 6))} autoComplete="one-time-code" />
                <button className="btn-primary w-full" disabled={f.code.length !== 6 || verifying === 'checking'} onClick={() => { setVerifying('checking'); setTimeout(() => setVerifying('done'), 800); }}>
                  {verifying === 'checking' ? 'Checking…' : 'Confirm'}
                </button>
              </div>
            )}
            {verifying === 'done' && <p className="flex items-center gap-2 rounded-2xl bg-good/15 p-3 font-bold text-good"><Icon name="check" size={20} strokeWidth={3} /> Verified JMU student</p>}
            {footer('Continue', verifying === 'done' && !!f.firstName.trim() && !!f.lastName.trim())}
          </Q>
        )}

        {step === 2 && (
          <Q title={`Nice to meet you, ${f.firstName}!`} sub="Add a photo so people recognize you at drops. You can skip this.">
            <div className="flex items-center gap-4">
              <label className="relative flex h-24 w-24 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-primary/50 bg-surface2 text-muted">
                {f.pfp ? <img src={f.pfp} alt="Your profile photo" className="h-full w-full object-cover" /> : <Icon name="camera" size={30} />}
                <input type="file" accept="image/*" className="sr-only" aria-label="Upload profile photo" onChange={async (e) => { const file = e.target.files?.[0]; if (file) set('pfp', await fileToDataUrl(file, 240, 0.8)); }} />
              </label>
              <div className="flex-1"><Input id="pr" label="Pronouns (optional)" placeholder="she/her, he/him, they/them" value={f.pronouns} onChange={(v) => set('pronouns', v)} /></div>
            </div>
            {footer('Continue', true)}
          </Q>
        )}

        {step === 3 && (
          <Q title="Synced from MyMadison" sub="We pulled your class schedule so Duke can plan around it. Classes update automatically.">
            {syncing ? (
              <div className="card flex items-center gap-3 p-4"><span className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" /> Connecting to MyMadison…</div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Select id="yr" label="Year" value={f.year} options={YEARS} onChange={(v) => set('year', v)} />
                  <Select id="mj" label="Major" value={f.major} options={MAJORS} onChange={(v) => set('major', v)} />
                </div>
                <ul className="card divide-y divide-line">
                  {scheduleFor(f.major).map((c) => (
                    <li key={c.code} className="flex items-center justify-between gap-3 p-3 text-sm">
                      <span><b>{c.code}</b> <span className="text-muted">{c.title}</span></span>
                      <span className="shrink-0 text-right text-xs text-muted">{c.days.map((d) => DAY_NAMES[d]).join('/')}<br />{fmtClock(c.start)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {footer('Looks right', !syncing)}
          </Q>
        )}

        {step === 4 && (
          <Q title="Where do you live?" sub="Helps us show drops that are easy to get to.">
            <Pills options={HOUSING} value={[f.housing]} onPick={(v) => set('housing', v)} big />
            <p className="label pt-2">How do you usually get around?</p>
            <Pills options={['Walking', 'Bus (HDPT)', 'Bike or scooter', 'I have a car']} value={[f.transport]} onPick={(v) => set('transport', v)} />
            {footer('Continue', !!f.housing && !!f.transport)}
          </Q>
        )}

        {step === 5 && (
          <Q title="What are you into?" sub={`Pick at least 3. These shape your feed and Duke’s suggestions. (${f.interests.length} picked)`}>
            <TagAdder id="own-tag" label="Don’t see yours? Make your own" onAdd={(t) => setF((s) => ({ ...s, interests: s.interests.includes(t) ? s.interests : [...s.interests, t] }))} />
            {custom.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-muted">Your own</p>
                <div className="flex flex-wrap gap-2">{custom.map((t) => <TagChip key={t} tag={t} selected onClick={() => toggle('interests', t)} />)}</div>
              </div>
            )}
            {TAG_GROUPS.map((g) => (
              <div key={g.label}>
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-muted">{g.label}</p>
                <div className="flex flex-wrap gap-2">{g.tags.map((t) => <TagChip key={t} tag={t} selected={f.interests.includes(t)} onClick={() => toggle('interests', t)} />)}</div>
              </div>
            ))}
            {footer('Continue', f.interests.length >= 3)}
          </Q>
        )}

        {step === 6 && (
          <Q title="What are you usually looking for?" sub="Pick any that fit.">
            <Pills multi options={['Going out', 'Relaxing', 'Studying']} value={f.vibes} onPick={(v) => toggle('vibes', v)} big />
            {footer('Continue', f.vibes.length > 0)}
          </Q>
        )}

        {step === 7 && (
          <Q title="How big of a group feels comfy?" sub="No wrong answer.">
            <Pills options={['Small (3–5 people)', 'Medium (6–10)', 'Big crowds are fine']} value={[f.groupSize]} onPick={(v) => set('groupSize', v)} big />
            <p className="label pt-3">After a long day you usually…</p>
            <Pills options={['Recharge alone', 'Depends on the day', 'Get energy from people']} value={[f.battery]} onPick={(v) => set('battery', v)} />
            {footer('Continue', !!f.groupSize && !!f.battery)}
          </Q>
        )}

        {step === 8 && (
          <Q title="When are you usually free?" sub="Besides your classes. Pick all that apply.">
            <Pills multi options={['Weekday mornings', 'Weekday afternoons', 'Weeknights', 'Late nights', 'Weekend days', 'Weekend nights']} value={f.freeTimes} onPick={(v) => toggle('freeTimes', v)} />
            {footer('Continue', f.freeTimes.length > 0)}
          </Q>
        )}

        {step === 9 && (
          <Q title="What are you hoping to find?" sub="Pick any that fit. Duke uses this to personalize your check-ins.">
            <Pills multi options={GOALS} value={f.goals} onPick={(v) => toggle('goals', v)} />
            <div className="pt-2">
              <label htmlFor="bio" className="label">In your own words (optional)</label>
              <textarea id="bio" className="input min-h-[96px]" maxLength={200} placeholder="New to JMU and looking for people to get food with after class. Big into indie music and cozy games." value={f.bio} onChange={(e) => set('bio', e.target.value)} />
              <p className="mt-1.5 flex justify-between text-xs text-muted"><span>This becomes your profile bio. You can change it later in Settings.</span><span>{f.bio.length}/200</span></p>
            </div>
            {footer('Continue', f.goals.length > 0 || !!f.bio.trim())}
          </Q>
        )}

        {step === 10 && (
          <Q title="Last thing: meet Duke" sub="Every morning Duke pops up for a quick check-in, then hangs out in the Duke tab whenever you want to chat.">
            <div className="card flex items-center gap-3 p-4">
              {f.pfp ? <img src={f.pfp} alt="" className="h-14 w-14 rounded-full object-cover" /> : <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lav text-lg font-extrabold">{(f.firstName[0] ?? '') + (f.lastName[0] ?? '')}</span>}
              <div>
                <p className="font-extrabold">{f.firstName} {f.lastName}</p>
                <p className="text-sm text-muted">{f.year} · {f.major}</p>
                {f.bio.trim() && <p className="mt-1 text-sm">{f.bio.trim()}</p>}
                <p className="mt-1 text-xs font-bold text-primary">{f.interests.slice(0, 5).map((t) => `#${t}`).join(' ')}</p>
              </div>
            </div>
            {footer('Start my first check-in', true, finish)}
          </Q>
        )}
      </div>
    </div>
  );
}

function Q({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <>
      <h1 className="mt-4 text-2xl font-extrabold leading-tight">{title}</h1>
      <p className="mt-1 text-muted">{sub}</p>
      <div className="mt-6 space-y-4">{children}</div>
    </>
  );
}

function Input({ id, label, value, onChange, type = 'text', placeholder, autoComplete, inputMode }: { id: string; label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; autoComplete?: string; inputMode?: 'numeric' }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} type={type} className="input" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} inputMode={inputMode} />
    </div>
  );
}

function Select({ id, label, value, options, onChange }: { id: string; label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select>
    </div>
  );
}

function Pills({ options, value, onPick, multi, big }: { options: string[]; value: string[]; onPick: (v: string) => void; multi?: boolean; big?: boolean }) {
  return (
    <div className={big ? 'grid gap-2' : 'flex flex-wrap gap-2'} role={multi ? 'group' : 'radiogroup'}>
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            role={multi ? undefined : 'radio'}
            aria-checked={multi ? undefined : on}
            aria-pressed={multi ? on : undefined}
            onClick={() => onPick(o)}
            className={`${big ? 'min-h-[56px] rounded-2xl px-4 text-left text-base' : 'min-h-[44px] rounded-full px-4 text-sm'} font-bold transition ${on ? 'bg-primary text-onprimary shadow-soft' : 'border border-line bg-surface text-ink'}`}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}
