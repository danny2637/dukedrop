import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { INTEREST_TAGS, YEARS, personById } from '../data/mock';
import { PageHeader } from '../components/PageHeader';
import { TagChip } from '../components/TagChip';
import { Toggle } from '../components/Toggle';
import { Avatar } from '../components/Avatar';
import { LevelBadge } from '../components/LevelBadge';
import { ChoiceGroup } from '../components/ChoiceGroup';
import { Icon } from '../components/Icon';
import { useToast } from '../components/Toast';
import type { Level } from '../types';

export default function Profile() {
  const { state, updateUser, updateSettings, unblock, resetDemo, signOut, setHostReports, showDrop } = useStore();
  const toast = useToast();
  const nav = useNavigate();
  const { user, settings } = state;
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div>
      <PageHeader title="Profile" />

      <section className="card mx-5 flex items-center gap-4 p-4">
        <Avatar id="me" size={60} label={user.firstName} />
        <div className="min-w-0 flex-1">
          <p className="text-xl font-extrabold">{user.firstName}</p>
          <p className="text-sm text-muted">{user.year} · {user.major}</p>
          <div className="mt-1"><LevelBadge level={user.comfort} /></div>
        </div>
      </section>

      <div className="mx-5 mt-3 grid grid-cols-3 gap-2">
        <QuickLink to="/crew" icon="users" label="Crew" />
        <QuickLink to="/host" icon="crown" label="Host" />
        <QuickLink to="/passport" icon="passport" label="Passport" />
      </div>

      <Section title="About you">
        <div className="space-y-3">
          <div>
            <label htmlFor="fname" className="label">First name</label>
            <input id="fname" className="input" value={user.firstName} onChange={(e) => updateUser({ firstName: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="year" className="label">Year</label>
              <select id="year" className="input" value={user.year} onChange={(e) => updateUser({ year: e.target.value })}>
                {YEARS.map((y) => <option key={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="major" className="label">Major</label>
              <input id="major" className="input" value={user.major} onChange={(e) => updateUser({ major: e.target.value })} />
            </div>
          </div>
          <ChoiceGroup
            legend="Comfort level"
            value={user.comfort}
            onChange={(l: Level) => updateUser({ comfort: l })}
            options={(['Chill', 'Social', 'Bold'] as Level[]).map((l) => ({ value: l, label: l }))}
          />
          <div>
            <span className="label">Interests</span>
            <div className="flex flex-wrap gap-2">
              {INTEREST_TAGS.map((t) => (
                <TagChip key={t} tag={t} selected={user.interests.includes(t)} onClick={() => updateUser({ interests: user.interests.includes(t) ? user.interests.filter((x) => x !== t) : [...user.interests, t] })} />
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section title="Settings">
        <div className="divide-y divide-line">
          <Toggle label="Quest drop notifications" sub="Pop-ups when a quest starts nearby" checked={settings.notifications} onChange={(v) => updateSettings({ notifications: v })} />
          <Toggle label="Dark mode" checked={settings.dark} onChange={(v) => updateSettings({ dark: v })} />
          <Toggle label="Demo mode" sub="Quest check-in always enabled" checked={settings.demoMode} onChange={(v) => updateSettings({ demoMode: v })} />
        </div>
      </Section>

      <Section title="Blocked users">
        {state.blocked.length ? (
          <ul className="divide-y divide-line">
            {state.blocked.map((id) => (
              <li key={id} className="flex items-center gap-3 py-2">
                <Avatar id={id} size={36} ring={false} />
                <span className="flex-1 font-bold">{personById(id)?.name}</span>
                <button className="btn-ghost !min-h-[40px] !px-3 text-sm" onClick={() => { unblock(id); toast('Unblocked', '👍'); }}>Unblock</button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">You haven’t blocked anyone. You can block people from the Crew page.</p>
        )}
      </Section>

      <Section title="Demo tools">
        <p className="mb-3 text-sm text-muted">Tip: tap the app name 3 times to trigger a quest drop.</p>
        <div className="grid gap-2">
          <button className="btn-ghost" onClick={() => { showDrop(); }}><Icon name="bell" size={18} /> Trigger quest drop now</button>
          <button className="btn-ghost" onClick={() => { const n = state.host.reportCount >= 3 ? 0 : 3; setHostReports(n); toast(n ? 'Host now has 3 reports (posting paused)' : 'Host reports cleared', '🧪'); }}>
            <Icon name="flag" size={18} /> {state.host.reportCount >= 3 ? 'Clear mock host reports' : 'Simulate 3 host reports'}
          </button>
          {confirmReset ? (
            <div className="rounded-2xl border border-danger/40 p-3">
              <p className="text-sm font-bold">Reset everything and return to onboarding?</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button className="btn-ghost" onClick={() => setConfirmReset(false)}>Cancel</button>
                <button className="btn-danger" onClick={() => { resetDemo(); nav('/welcome', { replace: true }); }}>Reset</button>
              </div>
            </div>
          ) : (
            <button className="btn-ghost text-danger" onClick={() => setConfirmReset(true)}><Icon name="refresh" size={18} /> Reset demo</button>
          )}
          <button className="btn-ghost" onClick={() => { signOut(); nav('/welcome', { replace: true }); }}><Icon name="logout" size={18} /> Sign out</button>
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mx-5 mt-6">
      <h2 className="section-title mb-2">{title}</h2>
      <div className="card p-4">{children}</div>
    </section>
  );
}

function QuickLink({ to, icon, label }: { to: string; icon: string; label: string }) {
  return (
    <Link to={to} className="card flex min-h-[64px] flex-col items-center justify-center gap-1 text-sm font-bold">
      <Icon name={icon} size={20} className="text-primary" />
      {label}
    </Link>
  );
}
