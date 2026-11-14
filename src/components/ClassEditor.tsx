import { useState } from 'react';
import type { ClassMeeting } from '../types';
import { WEEKDAYS, classError, fmtClassTime, normalizeCode } from '../lib/classes';
import { Icon } from './Icon';

const blank = { code: '', days: [] as number[], start: '', end: '', professor: '' };

/**
 * Students type in their own classes (course number + meeting time, professor optional).
 * Students type these in themselves.
 */
export function ClassEditor({ value, onChange, idPrefix = 'cls' }: { value: ClassMeeting[]; onChange: (v: ClassMeeting[]) => void; idPrefix?: string }) {
  const [f, setF] = useState(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const others = value.filter((c) => c.code !== editing);

  const save = () => {
    const err = classError(f, others);
    setError(err);
    if (err) return;
    const code = normalizeCode(f.code);
    const prev = value.find((c) => c.code === editing);
    const next: ClassMeeting = { code, days: [...f.days].sort(), start: f.start, end: f.end, ...(f.professor.trim() ? { professor: f.professor.trim() } : {}) };
    // Keep any old title (from earlier demo data) when editing the same class.
    if (prev?.title && prev.code === code) next.title = prev.title;
    onChange([...value.filter((c) => c.code !== editing && c.code !== code), next]);
    setF(blank);
    setEditing(null);
  };
  const edit = (c: ClassMeeting) => {
    setEditing(c.code);
    setError('');
    setF({ code: c.code, days: c.days, start: c.start.padStart(5, '0'), end: c.end.padStart(5, '0'), professor: c.professor ?? '' });
  };

  return (
    <div className="space-y-3">
      {value.length > 0 && (
        <ul className="card divide-y divide-line">
          {value.map((c) => (
            <li key={c.code} className={`flex items-center gap-3 p-3 ${editing === c.code ? 'bg-primary/5' : ''}`}>
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold">{c.code}</span>
                <span className="block text-sm text-muted">{fmtClassTime(c)}{c.professor ? ` · ${c.professor}` : ''}</span>
              </span>
              <button type="button" className="icon-btn !h-10 !w-10" aria-label={`Edit ${c.code}`} onClick={() => edit(c)}><Icon name="pencil" size={16} /></button>
              <button type="button" className="icon-btn !h-10 !w-10 text-danger" aria-label={`Remove ${c.code}`} onClick={() => { onChange(value.filter((x) => x.code !== c.code)); if (editing === c.code) { setEditing(null); setF(blank); } }}><Icon name="x" size={16} /></button>
            </li>
          ))}
        </ul>
      )}

      <fieldset className="space-y-3 rounded-2xl border border-dashed border-primary/40 p-4">
        <legend className="px-1 text-sm font-extrabold">{editing ? `Edit ${editing}` : value.length ? 'Add another class' : 'Add a class'}</legend>
        <div>
          <label htmlFor={`${idPrefix}-code`} className="label">Class number</label>
          <input id={`${idPrefix}-code`} className="input uppercase placeholder:normal-case" placeholder="ASL 101" value={f.code} maxLength={10} autoCapitalize="characters" autoCorrect="off" onChange={(e) => setF({ ...f, code: e.target.value })} />
        </div>
        <div>
          <span className="label" id={`${idPrefix}-days`}>Days</span>
          <div className="flex gap-1.5" role="group" aria-labelledby={`${idPrefix}-days`}>
            {WEEKDAYS.map((w) => {
              const on = f.days.includes(w.day);
              return (
                <button key={w.day} type="button" aria-pressed={on} aria-label={w.label} onClick={() => setF({ ...f, days: on ? f.days.filter((d) => d !== w.day) : [...f.days, w.day] })} className={`h-11 min-w-0 flex-1 rounded-xl text-sm font-extrabold ${on ? 'bg-primary text-onprimary' : 'border border-line bg-surface'}`}>
                  {w.short}
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${idPrefix}-start`} className="label">Starts</label>
            <input id={`${idPrefix}-start`} type="time" className="input" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-end`} className="label">Ends</label>
            <input id={`${idPrefix}-end`} type="time" className="input" value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} />
          </div>
        </div>
        <div>
          <label htmlFor={`${idPrefix}-prof`} className="label">Professor (optional)</label>
          <input id={`${idPrefix}-prof`} className="input" placeholder="Dr. Smith" value={f.professor} maxLength={40} onChange={(e) => setF({ ...f, professor: e.target.value })} />
        </div>
        {error && <p role="alert" className="text-sm font-bold text-danger">{error}</p>}
        <div className="flex gap-2">
          {editing && <button type="button" className="btn-ghost flex-1" onClick={() => { setEditing(null); setF(blank); setError(''); }}>Cancel</button>}
          <button type="button" className="btn-primary flex-1" onClick={save} disabled={!f.code.trim()}>
            <Icon name={editing ? 'check' : 'plus'} size={18} /> {editing ? 'Save class' : 'Add class'}
          </button>
        </div>
      </fieldset>
    </div>
  );
}
