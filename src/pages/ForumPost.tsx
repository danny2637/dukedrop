import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../store/AppStore';
import { personById } from '../data/mock';
import { timeAgo } from '../lib/time';
import { PageHeader } from '../components/PageHeader';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { useForumPosts, UpvoteButton } from './Forum';

export default function ForumPostPage() {
  const { id } = useParams();
  const posts = useForumPosts();
  const { addReply } = useStore();
  const [text, setText] = useState('');
  const post = posts.find((p) => p.id === id);
  if (!post) {
    return (
      <div className="px-5 pt-10 text-center">
        <h1 className="text-xl font-extrabold">Post not found</h1>
        <Link to="/forum" className="btn-primary mt-4">Back to forum</Link>
      </div>
    );
  }
  const author = post.authorId === 'me' ? 'You' : personById(post.authorId)?.name;
  return (
    <div>
      <PageHeader title="Question" back />
      <article className="card mx-5 p-4">
        <div className="flex gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-extrabold leading-snug">{post.title}</h1>
            <p className="mt-1 text-xs font-bold text-muted">{author} · {timeAgo(post.at)}</p>
          </div>
          <UpvoteButton post={post} />
        </div>
        {post.body && <p className="mt-3 leading-relaxed">{post.body}</p>}
        <div className="mt-3 flex flex-wrap gap-2">{post.tags.map((t) => <span key={t} className="text-sm font-bold text-primary">#{t}</span>)}</div>
      </article>

      <h2 className="section-title px-5 pb-2 pt-5">{post.replies.length} {post.replies.length === 1 ? 'reply' : 'replies'}</h2>
      <ul className="space-y-3 px-5">
        {post.replies.map((r) => (
          <li key={r.id} className="flex gap-3">
            <Avatar id={r.authorId} size={36} ring={false} />
            <div className={`flex-1 rounded-2xl rounded-tl-md p-3 ${r.authorId === 'me' ? 'bg-lav/40' : 'bg-surface shadow-card'}`}>
              <p className="text-xs font-extrabold">{r.authorId === 'me' ? 'You' : personById(r.authorId)?.name} <span className="font-bold text-muted">· {timeAgo(r.at)}</span></p>
              <p className="mt-1 text-sm">{r.text}</p>
            </div>
          </li>
        ))}
      </ul>

      <form
        className="sticky bottom-28 mx-5 mt-5 flex gap-2 rounded-full bg-bg/90 p-1 backdrop-blur"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          addReply(post.id, text.trim());
          setText('');
        }}
      >
        <label htmlFor="reply" className="sr-only">Write a reply</label>
        <input id="reply" className="input !rounded-full" placeholder="Write a reply…" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn-primary !h-11 !w-11 shrink-0 !px-0" aria-label="Send reply" disabled={!text.trim()}><Icon name="send" size={18} /></button>
      </form>
    </div>
  );
}
