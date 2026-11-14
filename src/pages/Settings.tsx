import { useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { ALL_TAGS, GOALS, HOUSING, MAJORS, TAG_GROUPS, YEARS, housingLabel } from '../data/mock';
import { ClassEditor } from '../components/ClassEditor';
import { checkText, flagMessage } from '../lib/moderation';
import { TagAdder } from '../components/TagAdder';
import { BANNER_DROP } from '../config';
import type { Vibe } from '../types';
import { PageHeader } from '../components/PageHeader';
import { TagChip } from '../components/TagChip';
import { Toggle } from '../components/Toggle';
import { Avatar } from '../components/Avatar';
import { VIBES } from '../components/VibeBadge';
import { Icon } from '../components/Icon';
import { useToast } from '../components/Toast';

export default function Settings() {
  const { account, priv, state, personById, updateAccount, updateSettings, unblock, switchAccount, removeAccount, resetDevice, setHostReports, showBanner, replayCheckin } = useStore();
  const toast = useToast();
  const nav = useNavigate();
  const [confirmReset, setConfirmReset] = useState(false);
  const [showTags, setShowTags] = useState(false);
  const loc = useLocation();
  // "Edit" on the Profile classes card links to /settings#classes.
  useEffect(() => {
    if (loc.hash !== '#classes') return;
    const t = window.setTimeout(() => { const el = document.getElementById('classes'); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 140); }, 350);
    return () => window.clearTimeout(t);
  }, [loc.hash]);
  if (!account) return null;
  const others = Object.values(state.accounts).filter((a) => a.id !== account.id);
  const toggleIn = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  return (
    <div>
      <PageHeader title="Settings" />

      <Section title="Profile">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field id="fn" label="First name"><input id="fn" className="input" value={account.firstName} onChange={(e) => updateAccount({ firstName: e.target.value })} /></Field>
            <Field id="ln" label="Last name"><input id="ln" className="input" value={account.lastName} onChange={(e) => updateAccount({ lastName: e.target.value })} /></Field>
          </div>
          <Field id="pr" label="Pronouns"><input id="pr" className="input" value={account.pronouns} onChange={(e) => updateAccount({ pronouns: e.target.value })} /></Field>
          <BioField value={account.bio} onSave={(bio) => updateAccount({ bio })} />
          <div className="grid grid-cols-2 gap-3">
            <Field id="yr" label="Year"><select id="yr" className="input" value={account.year} onChange={(e) => updateAccount({ year: e.target.value })}>{YEARS.map((y) => <option key={y}>{y}</option>)}</select></Field>
            <Field id="mj" label="Major"><select id="mj" className="input" value={account.major} onChange={(e) => updateAccount({ major: e.target.value })}>{(MAJORS.includes(account.major) ? MAJORS : [account.major, ...MAJORS]).map((m) => <option key={m}>{m}</option>)}</select></Field>
          </div>
          <Field id="hs" label="Housing"><select id="hs" className="input" value={housingLabel(account.housing)} onChange={(e) => updateAccount({ housing: e.target.value })}>{HOUSING.map((h) => <option key={h}>{h}</option>)}</select></Field>
        </div>
      </Section>

      <Section title="Classes">
        <div id="classes" className="scroll-mt-24">
          <p className="mb-3 flex items-start gap-2 text-sm text-muted"><Icon name="lock" size={16} className="mt-0.5 shrink-0" /> Only you can see these. Duke uses them to plan around class.</p>
          <ClassEditor value={account.classes} onChange={(classes) => updateAccount({ classes })} idPrefix="set" />
        </div>
      </Section>

      <Section title="Interests and vibe">
        <span className="label">What you’re looking for</span>
        <div className="mb-4 flex flex-wrap gap-2">
          {VIBES.map((v) => <TagChip key={v} tag={v} label={v} selected={account.vibes.includes(v)} onClick={() => updateAccount({ vibes: toggleIn<Vibe>(account.vibes, v) })} />)}
        </div>
        <span className="label">Interests ({account.interests.length})</span>
        <div className="flex flex-wrap gap-2">
          {(showTags ? [...account.interests.filter((t) => !ALL_TAGS.includes(t)), ...TAG_GROUPS.flatMap((g) => g.tags)] : account.interests).map((t) => <TagChip key={t} tag={t} selected={account.interests.includes(t)} onClick={() => updateAccount({ interests: toggleIn(account.interests, t) })} />)}
        </div>
        <button className="mt-3 text-sm font-bold text-primary underline" onClick={() => setShowTags(!showTags)}>{showTags ? 'Show only mine' : 'Add more interests'}</button>
        <div className="mt-3"><TagAdder id="settings-tag" label="Make your own tag" onAdd={(t) => { if (!account.interests.includes(t)) updateAccount({ interests: [...account.interests, t] }); toast(`#${t} added`); }} /></div>
        <span className="label mt-5 block">Hoping to find</span>
        <div className="flex flex-wrap gap-2">
          {GOALS.map((g) => <TagChip key={g} tag={g} label={g} selected={account.goals.includes(g)} onClick={() => updateAccount({ goals: toggleIn(account.goals, g) })} />)}
        </div>
      </Section>

      <Section title="Preferences">
        <div className="divide-y divide-line">
          <Toggle label="Drop alerts" sub="Pop-ups when a new drop is posted nearby" checked={priv.settings.notifications} onChange={(v) => updateSettings({ notifications: v })} />
          <Toggle label="Dark mode" checked={priv.settings.dark} onChange={(v) => updateSettings({ dark: v })} />
          <Toggle label="Demo mode" sub="Drop check-in always available" checked={priv.settings.demoMode} onChange={(v) => updateSettings({ demoMode: v })} />
        </div>
      </Section>

      <Section title="Blocked users">
        {priv.blocked.length ? (
          <ul className="divide-y divide-line">
            {priv.blocked.map((id) => (
              <li key={id} className="flex items-center gap-3 py-2">
                <Avatar id={id} size={36} ring={false} />
                <span className="flex-1 font-bold">{personById(id)?.name ?? 'Student'}</span>
                <button className="btn-ghost !min-h-[40px] !px-3 text-sm" onClick={() => { unblock(id); toast('Unblocked'); }}>Unblock</button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">You haven’t blocked anyone. You can block a host from any drop page.</p>
        )}
      </Section>

      <Section title="Accounts on this device">
        <p className="mb-3 text-sm text-muted">Make a second account to demo hosting and joining. Open another tab to use both at once; changes show up instantly.</p>
        <ul className="space-y-2">
          <li className="flex items-center gap-3 rounded-2xl bg-lav/30 p-2.5">
            <Avatar id={account.id} size={40} ring={false} link={false} />
            <span className="min-w-0 flex-1"><span className="block truncate font-extrabold">{account.firstName} {account.lastName}</span><span className="block truncate text-xs text-muted">Signed in · {account.email}</span></span>
          </li>
          {others.map((a) => (
            <li key={a.id} className="flex items-center gap-3 rounded-2xl border border-line p-2.5">
              <Avatar id={a.id} size={40} ring={false} link={false} />
              <span className="min-w-0 flex-1"><span className="block truncate font-extrabold">{a.firstName} {a.lastName}</span><span className="block truncate text-xs text-muted">{a.email}</span></span>
              <button className="btn-primary !min-h-[40px] !px-3 text-sm" onClick={() => { switchAccount(a.id); nav('/duke'); toast(`Switched to ${a.firstName}`); }}>Switch</button>
              <button className="icon-btn !h-10 !w-10" aria-label={`Remove ${a.firstName} from this device`} onClick={() => removeAccount(a.id)}><Icon name="x" size={16} /></button>
            </li>
          ))}
        </ul>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button className="btn-ghost" onClick={() => { switchAccount(null); nav('/welcome'); }}><Icon name="userplus" size={18} /> Add account</button>
          <button className="btn-ghost" onClick={() => { switchAccount(null); nav('/welcome'); }}><Icon name="logout" size={18} /> Sign out</button>
        </div>
      </Section>

      <Section title="Demo tools">
        <p className="mb-3 text-sm text-muted">Tip: tap the DukeDrop logo 3 times fast to trigger a drop alert.</p>
        <div className="grid gap-2">
          <button className="btn-ghost" onClick={() => showBanner(BANNER_DROP)}><Icon name="bell" size={18} /> Trigger drop alert</button>
          <button className="btn-ghost" onClick={() => { replayCheckin(); nav('/'); }}><Icon name="dog" size={18} /> Replay morning check-in</button>
          <button className="btn-ghost" onClick={() => { const n = priv.host.reportCount >= 3 ? 0 : 3; setHostReports(n); toast(n ? 'Host now has 3 reports (posting paused)' : 'Host reports cleared'); }}>
            <Icon name="flag" size={18} /> {priv.host.reportCount >= 3 ? 'Clear mock host reports' : 'Simulate 3 host reports'}
          </button>
          {confirmReset ? (
            <div className="rounded-2xl border border-danger/40 p-3">
              <p className="text-sm font-bold">Delete every account and drop on this device?</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button className="btn-ghost" onClick={() => setConfirmReset(false)}>Cancel</button>
                <button className="btn-danger" onClick={() => { resetDevice(); nav('/welcome', { replace: true }); }}>Reset</button>
              </div>
            </div>
          ) : (
            <button className="btn-ghost text-danger" onClick={() => setConfirmReset(true)}><Icon name="refresh" size={18} /> Reset demo</button>
          )}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mx-5 mb-6">
      <h2 className="section-title mb-2">{title}</h2>
      <div className="card p-4">{children}</div>
    </section>
  );
}

/** Bio box that only saves text that passes the blocked-words check. */
function BioField({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [draft, setDraft] = useState(value);
  const flag = checkText(draft);
  return (
    <Field id="bio" label="Bio">
      <textarea id="bio" className="input min-h-[70px]" maxLength={200} value={draft} onChange={(e) => { setDraft(e.target.value); if (!checkText(e.target.value)) onSave(e.target.value); }} />
      {flag && <p role="alert" className="mt-1.5 text-sm font-bold text-danger">{flagMessage(flag)} Your bio won’t save until it’s changed.</p>}
    </Field>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {children}
    </div>
  );
}
