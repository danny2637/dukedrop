import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { ALL_TAGS } from '../data/mock';
import { timeAgo } from '../lib/time';
import { Sheet } from '../components/Sheet';
import { TagChip } from '../components/TagChip';
import { TagAdder } from '../components/TagAdder';
import { checkText, flagMessage } from '../lib/moderation';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { useToast } from '../components/Toast';

const SORTS = ['Newest', 'Most replies', 'Unanswered'] as const;
type Sort = (typeof SORTS)[number];
const WINDOWS = [
  { id: 'all', label: 'Any time', ms: Infinity },
  { id: 'day', label: 'Today', ms: 86400000 },
  { id: 'week', label: 'This week', ms: 7 * 86400000 },
];

export default function Forum() {
  const { posts, personById, me } = useStore();
  const [q, setQ] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [sort, setSort] = useState<Sort>('Newest');
  const [win, setWin] = useState('all');
  const [mineOnly, setMineOnly] = useState(false);
  const [open, setOpen] = useState(false);

  const usedTags = Array.from(new Set(posts.flatMap((p) => p.tags)));
  const tagOptions = [...usedTags, ...ALL_TAGS.filter((t) => !usedTags.includes(t))];
  const query = q.trim().toLowerCase().replace(/^#/, '');
  const maxAge = WINDOWS.find((w) => w.id === win)!.ms;
  const shown = posts
    .filter((p) => !tags.length || p.tags.some((t) => tags.includes(t)))
    .filter((p) => !query || p.title.toLowerCase().includes(query) || p.body.toLowerCase().includes(query) || p.tags.some((t) => t.includes(query)))
    .filter((p) => Date.now() - p.at <= maxAge)
    .filter((p) => !mineOnly || p.authorId === me)
    .filter((p) => sort !== 'Unanswered' || p.replies.length === 0)
    .sort((a, b) => (sort === 'Most replies' ? b.replies.length - a.replies.length || b.at - a.at : b.at - a.at));

  return (
    <div>
      <div className="flex items-center gap-3 px-5 pb-3 pt-2">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold">Forum</h1>
          <p className="text-sm text-muted">Ask other Dukes anything</p>
        </div>
        <button onClick={() => setOpen(true)} className="btn-primary shrink-0 !px-4 text-sm"><Icon name="pencil" size={16} /> Ask</button>
      </div>

      <div className="sticky top-[58px] z-20 space-y-2 bg-bg/90 pb-2 pt-1 backdrop-blur">
        <div className="relative px-5">
          <Icon name="search" size={18} className="absolute left-9 top-1/2 -translate-y-1/2 text-muted" />
          <label htmlFor="forum-search" className="sr-only">Search questions</label>
          <input id="forum-search" type="search" className="input !rounded-full pl-11" placeholder="Search questions or #tags" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-5" aria-label="Sort and filter">
          {SORTS.map((s) => <Chip key={s} on={sort === s} onClick={() => setSort(s)}>{s}</Chip>)}
          <span className="w-px shrink-0 bg-line" aria-hidden />
          {WINDOWS.map((w) => <Chip key={w.id} on={win === w.id} onClick={() => setWin(w.id)}>{w.label}</Chip>)}
          <Chip on={mineOnly} onClick={() => setMineOnly(!mineOnly)}>My posts</Chip>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-5" aria-label="Filter by hashtag">
          <TagChip tag="all" label="All tags" selected={!tags.length} onClick={() => setTags([])} />
          {tagOptions.map((t) => <TagChip key={t} tag={t} selected={tags.includes(t)} onClick={() => setTags((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]))} />)}
        </div>
      </div>

      <ul className="space-y-3 px-5 pt-2">
        {shown.map((p) => (
          <li key={p.id}>
            <Link to={`/forum/${p.id}`} className="card block p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-muted">
                <Avatar id={p.authorId} size={24} ring={false} />
                <span>{p.authorId === me ? 'You' : personById(p.authorId)?.name}</span>
                <span>· {timeAgo(p.at)}</span>
              </div>
              <h2 className="mt-2 font-extrabold leading-snug">{p.title}</h2>
              {p.body && <p className="mt-1 line-clamp-2 text-sm text-muted">{p.body}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold">
                {p.tags.map((t) => <span key={t} className="text-primary">#{t}</span>)}
                <span className="ml-auto flex items-center gap-1 text-muted"><Icon name="forum" size={14} />{p.replies.length ? `${p.replies.length} ${p.replies.length === 1 ? 'reply' : 'replies'}` : 'No replies yet'}</span>
              </div>
            </Link>
          </li>
        ))}
        {shown.length === 0 && (
          <li className="card p-8 text-center">
            <Icon name="search" size={32} className="mx-auto text-muted" />
            <p className="mt-2 font-extrabold">No questions found</p>
            <button className="btn-primary mt-3" onClick={() => setOpen(true)}>Ask one</button>
          </li>
        )}
      </ul>

      <Composer open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={on} className={`min-h-[36px] shrink-0 rounded-full px-3.5 text-sm font-bold ${on ? 'bg-ink text-bg' : 'border border-line bg-surface text-ink'}`}>
      {children}
    </button>
  );
}

function Composer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addPost } = useStore();
  const toast = useToast();
  const nav = useNavigate();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [error, setError] = useState('');
  return (
    <Sheet open={open} onClose={onClose} title="Ask a question">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          const flag = checkText(title, body, tags.join(' '));
          if (flag) return setError(flagMessage(flag));
          setError('');
          const typed = Array.from(new Set(`${title} ${body}`.match(/#[\w-]+/g)?.map((t) => t.slice(1).toLowerCase()) ?? []));
          const id = addPost({ title: title.trim(), body: body.trim(), tags: Array.from(new Set([...tags, ...typed])).slice(0, 6) });
          setTitle(''); setBody(''); setTags([]);
          onClose();
          toast('Question posted');
          nav(`/forum/${id}`);
        }}
      >
        <div>
          <label htmlFor="q-title" className="label">Question</label>
          <input id="q-title" className="input" placeholder="What do you want to know?" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label htmlFor="q-body" className="label">Details (optional)</label>
          <textarea id="q-body" className="input min-h-[90px]" value={body} onChange={(e) => setBody(e.target.value)} />
        </div>
        <div>
          <span className="label">Hashtags</span>
          <div className="mb-3"><TagAdder id="ask-tag" label="Make your own" onAdd={(t) => setTags((s) => (s.includes(t) ? s : [...s, t].slice(0, 6)))} /></div>
          <div className="flex flex-wrap gap-2">{[...tags.filter((t) => !ALL_TAGS.includes(t)), ...ALL_TAGS].map((t) => <TagChip key={t} tag={t} selected={tags.includes(t)} onClick={() => setTags((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t].slice(0, 6)))} />)}</div>
        </div>
        {error && <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm font-bold text-danger">{error}</p>}
        <button className="btn-primary w-full" disabled={!title.trim()}>Post question</button>
      </form>
    </Sheet>
  );
}
