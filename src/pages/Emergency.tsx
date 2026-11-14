import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { EMERGENCY_CONTACTS, NEARBY_SERVICES } from '../data/mock';
import { PageHeader } from '../components/PageHeader';
import { Icon } from '../components/Icon';
import { useToast } from '../components/Toast';

export default function Emergency() {
  const { drops, addReport } = useStore();
  const toast = useToast();
  const [params] = useSearchParams();
  const [target, setTarget] = useState(params.get('report') ?? '');
  const [reason, setReason] = useState('Felt unsafe');
  const [details, setDetails] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <div>
      <PageHeader title="Get help" sub="You’re not alone. Help is one tap away." back />

      <a href="tel:911" className="mx-5 flex items-center gap-4 rounded-3xl bg-danger p-5 text-white shadow-soft transition active:scale-[.98]">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20"><Icon name="phone" size={28} /></span>
        <span className="flex-1">
          <span className="block text-lg font-extrabold">In an emergency, call 911</span>
          <span className="block text-sm opacity-90">Tap to call now</span>
        </span>
      </a>

      <ul className="mt-4 space-y-3 px-5">
        {EMERGENCY_CONTACTS.map((c) => (
          <li key={c.id}>
            <a href={`tel:${c.phone.replace(/[^\d+]/g, '')}`} aria-label={`Call ${c.label}, ${c.phone}`} className="card flex min-h-[64px] items-center gap-4 p-4 transition active:scale-[.98]">
              <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface2 text-primary"><Icon name={c.id === 'counseling' || c.id === 'lifeline' ? 'heart' : 'shield'} size={22} /></span>
              <span className="flex-1">
                <span className="block font-extrabold">{c.label}</span>
                <span className="block text-sm text-muted">{c.sub} · {c.phone}</span>
              </span>
              <span className="flex min-h-[44px] items-center gap-1.5 rounded-full bg-good px-3.5 text-sm font-extrabold text-white"><Icon name="phone" size={16} />Call</span>
            </a>
          </li>
        ))}
      </ul>

      <h2 className="section-title px-5 pb-2 pt-6">Nearest services</h2>
      <ul className="card mx-5 divide-y divide-line">
        {NEARBY_SERVICES.map((s) => (
          <li key={s.name} className="flex items-center gap-3 p-4">
            <Icon name="pin" className="text-primary" />
            <span className="flex-1">
              <span className="block font-bold">{s.name}</span>
              <span className="block text-xs text-muted">{s.kind}</span>
            </span>
            <span className="text-right text-sm">
              <span className="block font-extrabold">{s.distance}</span>
              <span className="block text-xs text-muted">{s.walk}</span>
            </span>
          </li>
        ))}
      </ul>

      <h2 className="section-title px-5 pb-2 pt-6" id="report">Report a quest or user</h2>
      {sent ? (
        <div className="card mx-5 p-5 text-center" role="status">
          <Icon name="shield" size={36} className="mx-auto text-primary" />
          <p className="mt-2 font-extrabold">Report received. Thank you.</p>
          <p className="text-sm text-muted">Our safety team reviews every report. If you’re in danger, call 911.</p>
          <button className="btn-ghost mt-4" onClick={() => { setSent(false); setDetails(''); setTarget(''); }}>Send another</button>
        </div>
      ) : (
        <form
          className="card mx-5 space-y-4 p-4"
          aria-labelledby="report"
          onSubmit={(e) => {
            e.preventDefault();
            if (!target.trim()) return;
            addReport({ target: target.trim(), reason, details: details.trim() });
            setSent(true);
            toast('Report sent');
          }}
        >
          <div>
            <label htmlFor="r-target" className="label">Which quest or person?</label>
            <input id="r-target" list="quest-names" className="input" placeholder="Quest title or name" value={target} onChange={(e) => setTarget(e.target.value)} />
            <datalist id="quest-names">{drops.map((d) => <option key={d.id} value={d.title} />)}</datalist>
          </div>
          <div>
            <label htmlFor="r-reason" className="label">What happened?</label>
            <select id="r-reason" className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
              {['Felt unsafe', 'Event didn’t match description', 'Harassment or hateful behavior', 'Spam or fake quest', 'Something else'].map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="r-details" className="label">Details (optional)</label>
            <textarea id="r-details" className="input min-h-[80px]" value={details} onChange={(e) => setDetails(e.target.value)} />
          </div>
          <button className="btn-danger w-full" disabled={!target.trim()}>Send report</button>
        </form>
      )}
    </div>
  );
}
