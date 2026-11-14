import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { computeStreak, useStore } from '../store/AppStore';
import { MOOD_LABELS } from '../lib/duke';
import { dayKey } from '../lib/time';
import type { DukeMessage } from '../types';
import { PixelScene, SpeechBubble, DukeAvatar } from '../components/PixelScene';
import type { DukeAnim } from '../components/DukeSprite';
import { MoodSlider } from '../components/MoodSlider';
import { DropRow } from '../components/DropCard';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';

/** Holds each animation for at least 2.5 s so Duke doesn't flicker between moods. */
function useCalmAnim(target: DukeAnim) {
  const [shown, setShown] = useState(target);
  const since = useRef(Date.now());
  useEffect(() => {
    if (target === shown) return;
    const wait = Math.max(0, 2500 - (Date.now() - since.current));
    const t = window.setTimeout(() => {
      setShown(target);
      since.current = Date.now();
    }, wait);
    return () => window.clearTimeout(t);
  }, [target, shown]);
  return shown;
}

export default function Duke() {
  const { account, priv, drops, me, startCheckin, answerDuke } = useStore();
  const [text, setText] = useState('');
  const [mood, setMood] = useState(3);
  const endRef = useRef<HTMLDivElement>(null);
  const messages = priv.duke.messages;
  const flow = priv.duke.flow;
  const today = dayKey();
  const checkedInToday = !!priv.checkins[today];
  const streak = computeStreak(priv.checkins);
  const lastDuke = [...messages].reverse().find((m) => m.from === 'duke');
  const last = messages[messages.length - 1];
  const awaitingMood = flow?.day === today && flow.step === 'mood';

  // Duke's animation follows the conversation: curious when asking or while you type,
  // excited when he has drops for you, happy after replying, asleep if left alone.
  const [wanted, setAnim] = useState<DukeAnim>(() => (new Date().getHours() < 5 ? 'sleep' : 'idle'));
  const anim = useCalmAnim(wanted);
  const lastId = lastDuke?.id;
  const asking = !!lastDuke && (lastDuke.widget === 'mood' || !!lastDuke.quick?.length);
  const resting: DukeAnim = asking ? 'tilt' : 'idle';
  // New Duke message: excited for drop ideas, calm for support, curious for questions, happy otherwise.
  useEffect(() => {
    if (!lastDuke) return;
    // Look at Duke's whole reply (everything since your last message), not just the final bubble.
    const lastMine = messages.map((m) => m.from).lastIndexOf('me');
    const reply = messages.slice(lastMine + 1);
    setAnim(reply.some((m) => m.dropIds?.length) ? 'excited' : lastDuke.widget === 'counseling' || lastDuke.widget === 'emergency' ? 'idle' : asking ? 'tilt' : 'happy');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastId]);
  // Happy and excited are short reactions, then he settles.
  useEffect(() => {
    if (wanted !== 'happy' && wanted !== 'excited') return;
    const t = window.setTimeout(() => setAnim(resting), 3200);
    return () => window.clearTimeout(t);
  }, [wanted, resting]);
  // Curious while you type; naps after 40 seconds of nothing happening.
  useEffect(() => {
    // Wait for a short pause in typing so Duke doesn't flip on every keystroke.
    const look = window.setTimeout(() => {
      if (text) setAnim('tilt');
      else setAnim((a) => (a === 'tilt' ? resting : a));
    }, 500);
    const nap = window.setTimeout(() => setAnim('sleep'), 40000);
    return () => { window.clearTimeout(nap); window.clearTimeout(look); };
  }, [text, lastId, resting]);

  // Start today's check-in automatically when Duke hasn't asked yet.
  useEffect(() => {
    if (!checkedInToday && !(flow?.day === today)) startCheckin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Runs after the page's own scroll-to-top, so the newest message stays in view.
  useEffect(() => {
    const t = window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 120);
    return () => window.clearTimeout(t);
  }, [messages.length]);

  const sendText = (t: string) => {
    if (!t.trim()) return;
    answerDuke(t.trim());
    setText('');
  };

  return (
    <div className="flex min-h-[calc(100dvh-140px)] flex-col">
      <section className="relative z-10 flex items-center gap-3 px-5 pb-2 pt-1">
        <div className="flex-1">
          <h1 className="text-xl font-extrabold">Duke</h1>
          <p className="text-sm text-muted">Your check-in buddy</p>
        </div>
        {streak > 0 && <span className="rounded-full bg-gold/15 px-3 py-1.5 text-sm font-extrabold text-[#8A5A12] dark:text-gold" aria-label={`${streak} day check-in streak`}>{streak}-day streak</span>}
      </section>

      <PixelScene height={300} dukeSize={235} anim={anim} onDukeTap={() => setAnim(wanted === 'sleep' ? 'excited' : 'happy')}>
        <div className="absolute inset-x-6 top-4 flex justify-center" aria-live="polite">
          {lastDuke && (
            <SpeechBubble className="max-w-[300px] text-[15px] leading-snug">
              <span className="line-clamp-4">{lastDuke.text}</span>
            </SpeechBubble>
          )}
        </div>
      </PixelScene>

      <section aria-label="Chat with Duke" className="-mt-3 flex-1 space-y-3 rounded-t-3xl bg-surface/80 px-4 pb-4 pt-5 shadow-card">
        {messages.length === 0 && <p className="text-center text-sm text-muted">Say hi to Duke!</p>}
        {messages.map((m, i) => (
          <Bubble key={m.id} m={m} isLast={i === messages.length - 1} firstName={account?.firstName ?? ''} me={me} drops={drops} />
        ))}

        {awaitingMood && last?.widget === 'mood' && (
          <div className="animate-pop ml-11 rounded-2xl border border-line bg-bg p-4">
            <MoodSlider value={mood} onChange={setMood} />
            <button className="btn-primary mt-3 w-full" onClick={() => answerDuke(MOOD_LABELS[mood - 1], String(mood))}>Check in</button>
          </div>
        )}

        {last?.from === 'duke' && last.quick && !awaitingMood && (
          <div className="ml-11 flex flex-wrap gap-2">
            {last.quick.map((q) => <button key={q} onClick={() => answerDuke(q)} className="animate-pop min-h-[40px] rounded-full border border-primary/40 bg-bg px-4 text-sm font-bold text-primary">{q}</button>)}
          </div>
        )}

        {checkedInToday && flow?.step === 'done' && !last?.quick && (
          <p className="pt-1 text-center text-xs font-bold text-muted">Today’s check-in is done. Duke’s still here to chat.</p>
        )}
        <div ref={endRef} />
      </section>

      <form
        className="sticky bottom-[88px] z-20 mx-3 mt-2 flex items-center gap-2 rounded-full border border-line bg-surface p-1.5 pl-3 shadow-soft"
        onSubmit={(e) => { e.preventDefault(); sendText(text); }}
      >
        <DukeAvatar size={32} />
        <label htmlFor="duke-input" className="sr-only">Message Duke</label>
        <input id="duke-input" className="min-h-[40px] flex-1 bg-transparent text-sm placeholder:text-muted focus:outline-none" placeholder={awaitingMood ? 'Or tell Duke how you’re feeling…' : 'Tell Duke what’s on your mind…'} value={text} onChange={(e) => setText(e.target.value)} />
        <button className="flex h-10 w-12 items-center justify-center rounded-full bg-primary text-onprimary disabled:opacity-40" aria-label="Send" disabled={!text.trim()}><Icon name="send" size={18} /></button>
      </form>
    </div>
  );
}

function Bubble({ m, isLast, me, drops }: { m: DukeMessage; isLast: boolean; firstName: string; me: string; drops: ReturnType<typeof useStore>['drops'] }) {
  if (m.from === 'me') {
    return (
      <div className="flex items-end justify-end gap-2">
        <p className="max-w-[78%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-sm text-onprimary">{m.text}</p>
        <Avatar id={me} size={28} ring={false} link={false} />
      </div>
    );
  }
  const suggested = (m.dropIds ?? []).map((id) => drops.find((d) => d.id === id)).filter(Boolean);
  return (
    <div className={`flex items-start gap-2 ${isLast ? 'animate-pop' : ''}`}>
      <DukeAvatar size={34} />
      <div className="min-w-0 max-w-[85%] space-y-2">
        <p className="rounded-2xl rounded-tl-md bg-bg px-3.5 py-2 text-sm shadow-card">{m.text}</p>
        {suggested.map((d) => <DropRow key={d!.id} drop={d!} />)}
        {m.widget === 'emergency' && (
          <div className="grid grid-cols-2 gap-2">
            <a href="tel:911" className="btn bg-danger text-sm text-white">Call 911</a>
            <a href="tel:5405686911" className="btn-ghost text-sm">JMU Police</a>
          </div>
        )}
        {m.widget === 'counseling' && (
          <div className="grid grid-cols-2 gap-2">
            <a href="tel:5405686552" className="btn bg-lav/50 text-sm text-ink">Call Counseling</a>
            <Link to="/emergency" className="btn-ghost text-sm">More help</Link>
          </div>
        )}
      </div>
    </div>
  );
}
