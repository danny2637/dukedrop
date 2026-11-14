import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { timeAgo } from '../lib/time';
import { PageHeader } from '../components/PageHeader';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { ConfirmSheet } from '../components/ConfirmSheet';
import { checkText, flagMessage } from '../lib/moderation';
import { useToast } from '../components/Toast';

export default function ForumPostPage() {
  const { id } = useParams();
  const { posts, addReply, deletePost, deleteReply, personById, me } = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState<null | { kind: 'post' } | { kind: 'reply'; id: string }>(null);
  const post = posts.find((p) => p.id === id);
  if (!post) {
    return (
      <div className="px-5 pt-10 text-center">
        <h1 className="text-xl font-extrabold">Post not found</h1>
        <Link to="/forum" className="btn-primary mt-4">Back to forum</Link>
      </div>
    );
  }
  const name = (pid: string) => (pid === me ? 'You' : personById(pid)?.name);
  return (
    <div>
      <PageHeader
        title="Question"
        back
        right={post.authorId === me ? <button className="btn-ghost !min-h-[40px] !px-3 text-sm text-danger" onClick={() => setConfirm({ kind: 'post' })}><Icon name="x" size={16} /> Take down</button> : undefined}
      />
      <article className="card mx-5 p-4">
        <div className="flex items-center gap-2 text-xs font-bold text-muted">
          <Avatar id={post.authorId} size={28} ring={false} /> {name(post.authorId)} · {timeAgo(post.at)}
        </div>
        <h1 className="mt-2 text-xl font-extrabold leading-snug">{post.title}</h1>
        {post.body && <p className="mt-2 leading-relaxed">{post.body}</p>}
        <div className="mt-3 flex flex-wrap gap-2">{post.tags.map((t) => <span key={t} className="text-sm font-bold text-primary">#{t}</span>)}</div>
      </article>

      <h2 className="section-title px-5 pb-2 pt-5">{post.replies.length} {post.replies.length === 1 ? 'reply' : 'replies'}</h2>
      <ul className="space-y-3 px-5">
        {post.replies.map((r) => (
          <li key={r.id} className="flex gap-3">
            <Avatar id={r.authorId} size={36} ring={false} />
            <div className={`flex-1 rounded-2xl rounded-tl-md p-3 ${r.authorId === me ? 'bg-lav/40' : 'bg-surface shadow-card'}`}>
              <p className="flex items-center text-xs font-extrabold">{name(r.authorId)} <span className="ml-1 font-bold text-muted">· {timeAgo(r.at)}</span>
                {r.authorId === me && <button className="ml-auto font-bold text-muted underline" onClick={() => setConfirm({ kind: 'reply', id: r.id })}>Delete</button>}
              </p>
              <p className="mt-1 text-sm">{r.text}</p>
            </div>
          </li>
        ))}
        {post.replies.length === 0 && <li className="text-sm text-muted">No replies yet. Be the first to help out.</li>}
      </ul>

      <form className="sticky bottom-28 mx-5 mt-5 flex gap-2 rounded-full bg-bg/90 p-1 backdrop-blur" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; const flag = checkText(text); if (flag) return setError(flagMessage(flag)); setError(''); addReply(post.id, text.trim()); setText(''); }}>
        <label htmlFor="reply" className="sr-only">Write a reply</label>
        <input id="reply" className="input !rounded-full" placeholder="Write a reply…" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn-primary !h-11 !w-11 shrink-0 !px-0" aria-label="Send reply" disabled={!text.trim()}><Icon name="send" size={18} /></button>
      </form>

      {error && <p role="alert" className="mx-5 mt-2 rounded-xl bg-danger/10 p-3 text-sm font-bold text-danger">{error}</p>}

      <ConfirmSheet
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm?.kind === 'reply' ? 'Delete your reply?' : 'Take down your question?'}
        body={confirm?.kind === 'reply' ? 'It’ll be removed for everyone.' : 'It’ll be removed from the forum for everyone, along with its replies.'}
        confirmLabel={confirm?.kind === 'reply' ? 'Delete reply' : 'Take it down'}
        onConfirm={() => {
          if (confirm?.kind === 'reply') { deleteReply(post.id, confirm.id); toast('Reply deleted'); }
          else { deletePost(post.id); toast('Question taken down'); nav('/forum', { replace: true }); }
        }}
      />
    </div>
  );
}
