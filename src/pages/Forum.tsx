import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { SEED_POSTS, personById } from '../data/mock';
import { timeAgo } from '../lib/time';
import type { ForumPost } from '../types';
import { PageHeader } from '../components/PageHeader';
import { Sheet } from '../components/Sheet';
import { Icon } from '../components/Icon';
import { useToast } from '../components/Toast';

/** Merge seed posts with user posts + replies + upvotes from local state. */
export function useForumPosts() {
  const { state } = useStore();
  return useMemo(
    () =>
      [...state.posts, ...SEED_POSTS]
        .filter((p) => !state.blocked.includes(p.authorId))
        .map((p) => ({
          ...p,
          replies: [...p.replies, ...(state.replies[p.id] ?? [])].filter((r) => !state.blocked.includes(r.authorId)),
          upvotes: p.authorId === 'me' ? (state.upvoted.includes(p.id) ? 1 : 0) : p.upvotes + (state.upvoted.includes(p.id) ? 1 : 0),
        })),
    [state.posts, state.replies, state.upvoted, state.blocked],
  );
}

export function UpvoteButton({ post }: { post: ForumPost }) {
  const { state, toggleUpvote } = useStore();
  const on = state.upvoted.includes(post.id);
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        toggleUpvote(post.id);
      }}
      aria-pressed={on}
      aria-label={`Upvote, ${post.upvotes} votes`}
      className={`flex min-h-[44px] min-w-[44px] flex-col items-center justify-center rounded-2xl px-2 font-extrabold transition active:scale-95 ${on ? 'bg-primary text-onprimary' : 'bg-surface2 text-ink'}`}
    >
      <Icon name="up" size={18} strokeWidth={2.6} />
      <span className="text-sm tabular-nums">{post.upvotes}</span>
    </button>
  );
}

export default function Forum() {
  const posts = useForumPosts();
  const [q, setQ] = useState('');
  const [tag, setTag] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const allTags = Array.from(new Set(posts.flatMap((p) => p.tags)));
  const query = q.trim().toLowerCase().replace(/^#/, '');
  const shown = posts
    .filter((p) => !tag || p.tags.includes(tag))
    .filter((p) => !query || p.title.toLowerCase().includes(query) || p.body.toLowerCase().includes(query) || p.tags.some((t) => t.includes(query)))
    .sort((a, b) => b.upvotes - a.upvotes || b.at - a.at);

  return (
    <div>
      <PageHeader title="Forum" sub="Ask other Dukes anything" />
      <div className="px-5">
        <label htmlFor="forum-search" className="sr-only">Search questions</label>
        <div className="relative">
          <Icon name="search" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input id="forum-search" type="search" className="input !rounded-full pl-11" placeholder="Search questions or #tags" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 py-3" aria-label="Filter by hashtag">
        <button onClick={() => setTag(null)} aria-pressed={!tag} className={`min-h-[40px] shrink-0 rounded-full px-4 text-sm font-bold ${!tag ? 'bg-primary text-onprimary' : 'border border-line bg-surface'}`}>All</button>
        {allTags.map((t) => (
          <button key={t} onClick={() => setTag(tag === t ? null : t)} aria-pressed={tag === t} className={`min-h-[40px] shrink-0 rounded-full px-4 text-sm font-bold ${tag === t ? 'bg-primary text-onprimary' : 'border border-line bg-surface'}`}>
            #{t}
          </button>
        ))}
      </div>

      <ul className="space-y-3 px-5">
        {shown.map((p) => (
          <li key={p.id}>
            <Link to={`/forum/${p.id}`} className="card flex gap-3 p-4">
              <UpvoteButton post={p} />
              <div className="min-w-0 flex-1">
                <h2 className="font-extrabold leading-snug">{p.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{p.body}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-muted">
                  {p.tags.map((t) => <span key={t} className="text-primary">#{t}</span>)}
                  <span className="flex items-center gap-1"><Icon name="forum" size={14} />{p.replies.length} {p.replies.length === 1 ? 'reply' : 'replies'}</span>
                  <span>{p.authorId === 'me' ? 'You' : personById(p.authorId)?.name} · {timeAgo(p.at)}</span>
                </div>
              </div>
            </Link>
          </li>
        ))}
        {shown.length === 0 && (
          <li className="card p-8 text-center">
            <p className="text-4xl" aria-hidden>🔎</p>
            <p className="mt-2 font-extrabold">No questions found</p>
            <p className="text-sm text-muted">Be the first to ask!</p>
          </li>
        )}
      </ul>

      <button onClick={() => setOpen(true)} className="btn-primary fixed bottom-28 right-[max(1.25rem,calc(50vw-215px+1.25rem))] z-30 !min-h-[52px] shadow-xl">
        <Icon name="pencil" size={18} /> Ask a question
      </button>
      <Composer open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

function Composer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addPost } = useStore();
  const toast = useToast();
  const nav = useNavigate();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState('');
  return (
    <Sheet open={open} onClose={onClose} title="Ask a question">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          const parsed = Array.from(new Set((tags + ' ' + title + ' ' + body).match(/#[\w-]+/g)?.map((t) => t.slice(1).toLowerCase()) ?? []));
          const id = addPost({ title: title.trim(), body: body.trim(), tags: parsed.length ? parsed : ['general'] });
          setTitle(''); setBody(''); setTags('');
          onClose();
          toast('Question posted', '💬');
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
          <label htmlFor="q-tags" className="label">Hashtags</label>
          <input id="q-tags" className="input" placeholder="#food #firstyear" value={tags} onChange={(e) => setTags(e.target.value)} />
        </div>
        <button className="btn-primary w-full" disabled={!title.trim()}>Post question</button>
      </form>
    </Sheet>
  );
}
