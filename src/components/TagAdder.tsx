import { useState } from 'react';
import { cleanTag } from '../data/mock';
import { Icon } from './Icon';

/** Text box for making your own hashtag. Calls onAdd with a cleaned tag. */
export function TagAdder({ onAdd, id = 'tag-add', label = 'Add your own' }: { onAdd: (tag: string) => void; id?: string; label?: string }) {
  const [text, setText] = useState('');
  const tag = cleanTag(text);
  const add = () => {
    if (!tag) return;
    onAdd(tag);
    setText('');
  };
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-muted">#</span>
          <input
            id={id}
            className="input !pl-7"
            placeholder="lofi, pottery, f1…"
            value={text}
            maxLength={30}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
            autoCapitalize="none"
            autoCorrect="off"
          />
        </div>
        <button type="button" className="btn-primary !min-h-[44px] !px-4" disabled={!tag} onClick={add} aria-label={tag ? `Add #${tag}` : 'Add tag'}>
          <Icon name="plus" size={18} /> Add
        </button>
      </div>
    </div>
  );
}
