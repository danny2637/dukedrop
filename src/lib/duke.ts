/**
 * Duke Dog: a scripted, personalized check-in buddy. No AI service; everything runs on-device.
 * It uses the student's name, the classes they added, interests, vibes and joined drops.
 *
 * Two parts:
 *  - advance(): the daily check-in questions. Typed answers are understood ("pretty tired" -> Meh),
 *    and anything off-topic ("when's my next class?") gets answered before Duke re-asks.
 *  - respond(): free chat. Matches what you said to a topic and answers from your real data.
 */
import type { ClassMeeting, Drop, DukeMessage, Vibe } from '../types';

export interface DukeCtx {
  firstName: string;
  year: string;
  major?: string;
  interests: string[];
  vibes: Vibe[];
  classes: ClassMeeting[];
  drops: Drop[];
  joinedIds: string[];
  spotsLeft: (d: Drop) => number;
  streak: number;
  now: number;
}

export type Step = 'mood' | 'sleep' | 'classes' | 'battery' | 'want' | 'open' | 'done';
export interface Flow {
  day: string;
  step: Step;
  answers: Partial<Record<Step, string>>;
}

let n = 0;
const msg = (text: string, extra: Partial<DukeMessage> = {}): DukeMessage => ({ id: `duke-${Date.now()}-${n++}`, from: 'duke', text, at: Date.now(), ...extra });
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

export const MOOD_LABELS = ['Rough', 'Meh', 'Okay', 'Good', 'Great'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY = 86400000;
const HELP_QUICK = ['When’s my next class?', 'Am I free this afternoon?', 'What’s happening tonight?', 'I’m stressed'];

// ---------- time helpers ----------
const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
export const fmtClock = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
const fmtMin = (mins: number) => fmtClock(`${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`);
const dayStart = (t: number) => new Date(t).setHours(0, 0, 0, 0);
const minsNow = (t: number) => {
  const d = new Date(t);
  return d.getHours() * 60 + d.getMinutes();
};
const duration = (mins: number) => {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} hr ${m} min` : `${h} hr${h > 1 ? 's' : ''}`;
};
const daysLabel = (days: number[]) => {
  const names = [1, 2, 3, 4, 5, 6, 0].filter((d) => days.includes(d)).map((d) => DAY_NAMES[d]);
  return names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
};
const classLine = (c: ClassMeeting) => `${c.code} ${fmtClock(c.start)}–${fmtClock(c.end)}${c.professor ? ` with ${c.professor}` : ''}`;

export function classesOn(classes: ClassMeeting[], t: number) {
  const day = new Date(t).getDay();
  return classes.filter((c) => c.days.includes(day)).sort((a, b) => toMin(a.start) - toMin(b.start));
}

/** Does [start, end) overlap any class meeting? Returns the class if so. */
export function classConflict(classes: ClassMeeting[], start: number, end: number): ClassMeeting | undefined {
  for (let t = dayStart(start); t < end; t += DAY) {
    for (const c of classesOn(classes, t)) {
      const cs = t + toMin(c.start) * 60000;
      const ce = t + toMin(c.end) * 60000;
      if (start < ce && end > cs) return c;
    }
  }
  return undefined;
}

/** The next class meeting from `now`, up to a week out. */
function nextClass(classes: ClassMeeting[], now: number) {
  for (let i = 0; i < 8; i++) {
    const day = dayStart(now) + i * DAY;
    for (const c of classesOn(classes, day)) {
      const start = day + toMin(c.start) * 60000;
      const end = day + toMin(c.end) * 60000;
      if (end > now) return { c, start, end, inProgress: start <= now, dayOffset: i };
    }
  }
  return undefined;
}

/** Free stretches on a day between 8 AM and 11 PM (from now, if it's today). */
function freeWindows(classes: ClassMeeting[], day: number, now: number) {
  const isToday = dayStart(now) === day;
  let cursor = Math.max(8 * 60, isToday ? minsNow(now) : 0);
  const close = 23 * 60;
  const out: [number, number][] = [];
  for (const c of classesOn(classes, day)) {
    const s = toMin(c.start);
    const e = toMin(c.end);
    if (e <= cursor) continue;
    if (s - cursor >= 20) out.push([cursor, s]);
    cursor = Math.max(cursor, e);
  }
  if (close - cursor >= 20) out.push([cursor, close]);
  return out;
}

function partOfDay(now: number) {
  const h = new Date(now).getHours();
  if (h < 5) return 'late';
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

/** "today", "tomorrow", "friday"... -> the start of that day. */
function dayFromText(t: string, now: number): { day: number; label: string } | null {
  if (/\b(today|tonight|this (morning|afternoon|evening))\b/.test(t)) return { day: dayStart(now), label: 'today' };
  if (/\b(tomorrow|tmrw|tmr|tomorow)\b/.test(t)) return { day: dayStart(now) + DAY, label: 'tomorrow' };
  const names: [RegExp, number][] = [[/\bsun(day)?\b/, 0], [/\bmon(day)?\b/, 1], [/\btue(s|sday)?\b/, 2], [/\bwed(s|nesday)?\b/, 3], [/\bthu(r|rs|rsday)?\b/, 4], [/\bfri(day)?\b/, 5], [/\bsat(urday)?\b/, 6]];
  for (const [re, d] of names) {
    if (re.test(t)) {
      const offset = (d - new Date(now).getDay() + 7) % 7;
      return { day: dayStart(now) + offset * DAY, label: offset === 0 ? 'today' : offset === 1 ? 'tomorrow' : DAY_NAMES[d] };
    }
  }
  return null;
}

/** "at 3", "3:30pm", "noon" -> minutes after midnight. */
function timeFromText(t: string): number | null {
  if (/\bnoon\b/.test(t)) return 12 * 60;
  const m = t.match(/\b(?:at |around |by )?(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?\b/);
  if (!m || (!m[3] && !/\b(at|around|by)\s+\d/.test(t))) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (h > 12 || min > 59) return null;
  const pm = m[3]?.startsWith('p');
  if (pm && h < 12) h += 12;
  if (!m[3] && h < 8) h += 12; // "at 3" means 3 PM
  if (m[3]?.startsWith('a') && h === 12) h = 0;
  return h * 60 + min;
}

/** Which of the student's classes does the text mention? ("asl", "ASL101", "my cs 345 class") */
function mentionedClass(classes: ClassMeeting[], t: string) {
  const squash = t.replace(/\s+/g, '');
  const exact = classes.find((c) => squash.includes(c.code.toLowerCase().replace(/\s+/g, '')));
  if (exact) return exact;
  const bySubject = classes.filter((c) => new RegExp(`\\b${c.code.split(' ')[0].toLowerCase()}\\b`).test(t));
  if (bySubject.length === 1) return bySubject[0];
  return classes.find((c) => c.title && t.includes(c.title.toLowerCase()));
}

export function suggest(ctx: DukeCtx, opts: { vibe?: Vibe; tags?: string[]; after?: number; limit?: number } = {}) {
  const after = opts.after ?? ctx.now;
  const list = ctx.drops
    .filter((d) => d.start > after && d.start - ctx.now < 3 * DAY)
    .filter((d) => ctx.spotsLeft(d) > 0 && !ctx.joinedIds.includes(d.id))
    .filter((d) => !classConflict(ctx.classes, d.start, d.start + d.durationMin * 60000))
    // Asked for something specific? Only suggest drops that match it.
    .filter((d) => (!opts.vibe && !opts.tags?.length) || (opts.vibe && d.vibe === opts.vibe) || (opts.tags ?? []).some((t) => d.tags.includes(t)))
    .map((d) => {
      let score = 0;
      if (opts.vibe && d.vibe === opts.vibe) score += 5;
      if (!opts.vibe && ctx.vibes.includes(d.vibe)) score += 2;
      score += d.tags.filter((t) => ctx.interests.includes(t)).length * 2;
      score += (opts.tags ?? []).filter((t) => d.tags.includes(t)).length * 4;
      score -= (d.start - ctx.now) / 3600000 / 12; // sooner is better
      return { d, score };
    })
    .sort((a, b) => b.score - a.score);
  return list.slice(0, opts.limit ?? 2).map((x) => x.d.id);
}

/** "in 30 minutes", "tonight at 7:00 PM", "tomorrow at 3:00 PM", "happening now". */
export function whenLabel(start: number, now: number) {
  const mins = Math.round((start - now) / 60000);
  if (mins <= 0) return 'happening right now';
  if (mins < 60) return `in ${mins} ${mins === 1 ? 'minute' : 'minutes'}`;
  const d = new Date(start);
  const clock = fmtMin(d.getHours() * 60 + d.getMinutes());
  if (mins < 90) return `in about an hour (${clock})`;
  const days = Math.round((dayStart(start) - dayStart(now)) / DAY);
  if (days === 0) return d.getHours() >= 17 ? `tonight at ${clock}` : `today at ${clock}`;
  if (days === 1) return `tomorrow at ${clock}`;
  return `${DAY_NAMES[d.getDay()]} at ${clock}`;
}

/** One natural sentence about a drop: "There’s Calc study group at Carrier Library in 30 minutes (2 spots left)." */
function pitchLine(ctx: DukeCtx, d: Drop) {
  const left = ctx.spotsLeft(d);
  const spots = left <= 3 ? ` (only ${left} ${left === 1 ? 'spot' : 'spots'} left)` : '';
  return `${pick(['Oh nice, there’s', 'Ooh, there’s', 'Good timing, there’s', 'Perfect, there’s'])} ${d.title} at ${d.place.name} ${whenLabel(d.start, ctx.now)}${spots}.`;
}

/** Messages with drop cards get a sentence naming the soonest one; empty suggestions say so. */
function pitchify(ctx: DukeCtx, msgs: DukeMessage[]): DukeMessage[] {
  return msgs.map((m) => {
    if (!m.dropIds) return m;
    // Drop generic lead-ins like "Try one of these:" since the pitch names the drop.
    const lead = m.text
      .replace(/\s*[^.!?]*\b(?:these|coming up|what’s cooking|what i found|ideas for you|fits you|a couple)\b[^.!?]*:\s*$/i, '')
      .replace(/:\s*$/, '.')
      .trim();
    if (!m.dropIds.length) return { ...m, text: /host one/i.test(m.text) ? m.text : `${lead} Nothing like that is up right now, but you could host one!`, dropIds: undefined };
    const first = ctx.drops.find((d) => d.id === m.dropIds![0]);
    return first ? { ...m, text: `${lead ? `${lead} ` : ''}${pitchLine(ctx, first)}${m.dropIds.length > 1 ? ' Here’s another option too:' : ' Tap it to join.'}` } : m;
  });
}

// ---------- understanding typed check-in answers ----------
/** "pretty good" -> 4, "not great" -> 2, "3/5" -> 3. Null if it isn't a mood. */
export function moodFromText(text: string): number | null {
  const t = text.toLowerCase().trim();
  const num = t.match(/^(?:i'?m (?:a |at )?)?([1-5])(?:\s*\/\s*5| out of 5)?\.?$/) ?? t.match(/\b([1-5])\s*(?:\/|out of)\s*5\b/);
  if (num) return Number(num[1]);
  const label = MOOD_LABELS.findIndex((l) => l.toLowerCase() === t);
  if (label >= 0) return label + 1;
  if (/\b(not (?:so |that |too )?(?:great|good|well)|could be better|meh|blah|tired|exhausted|stressed|anxious|sad|down|bad|sick|drained|lonely|homesick|mid|eh)\b/.test(t)) return 2;
  if (/\b(terrible|awful|horrible|worst|miserable|rough|crying|hopeless|really bad|so bad|not okay|not ok)\b/.test(t)) return 1;
  if (/\b(not bad|okay|ok|fine|alright|aight|decent|so-?so|surviving|chillin|chilling|neutral)\b/.test(t)) return 3;
  if (/\b(amazing|awesome|great|fantastic|incredible|excellent|ecstatic|pumped|hyped|so good|the best|perfect|thriving)\b/.test(t)) return 5;
  if (/\b(good|happy|nice|solid|well|pretty good|content|productive|excited)\b/.test(t)) return 4;
  return null;
}

/** Turns a typed answer into one of the step's choices, or null if it's about something else. */
function interpret(step: Step, text: string): string | null {
  const t = text.toLowerCase();
  switch (step) {
    case 'sleep':
      if (/\b(barely|didn'?t|did not|no sleep|all ?-?nighter|bad|terrible|awful|exhausted|tired|\d ?hours?|insomnia|couldn'?t)\b/.test(t) && !/\b([7-9]|1[0-2]) ?hours?\b/.test(t)) return 'Barely slept';
      if (/\b(great|good|well|amazing|like a baby|like a rock|solid|([7-9]|1[0-2]) ?hours?|rested)\b/.test(t)) return 'Slept great';
      if (/\b(ok|okay|fine|alright|meh|decent|eh|so-?so)\b/.test(t)) return 'It was okay';
      return null;
    case 'classes':
      if (/\b(swamped|drowning|so much|too much|dying|behind)\b/.test(t)) return 'Totally swamped';
      if (/\b(stress|stressed|nervous|anxious|worried|exam|test|quiz|kinda|little|bit)\b/.test(t)) return 'A little stressed';
      if (/\b(ready|good|fine|great|chill|easy|ok|okay|confident|prepared|no class|free|nothing|resting|rest|work|out)\b/.test(t)) return 'Ready for it';
      return null;
    case 'battery':
      if (/\b(empty|drained|dead|low|zero|none|tired|exhausted|introvert|alone|0)\b/.test(t)) return 'Running on empty';
      if (/\b(half|medium|mid|some|depends|okay|ok|50)\b/.test(t)) return 'About half';
      if (/\b(full|charged|high|great|ready|100|social|hyped|lots)\b/.test(t)) return 'Fully charged';
      return null;
    case 'want':
      if (/\b(study|studying|homework|work|library|grind)\b/.test(t)) return 'Studying';
      if (/\b(relax|relaxing|chill|rest|nap|low[- ]?key|quiet|calm|nothing)\b/.test(t)) return 'Relaxing';
      if (/\b(go(ing)? out|out|social|people|fun|explore|adventure|downtown)\b/.test(t)) return 'Going out';
      return null;
    default:
      return text;
  }
}

const QUESTION: Record<Exclude<Step, 'mood' | 'open' | 'done'>, { text: string; quick: string[] }> = {
  sleep: { text: 'How’d you sleep last night?', quick: ['Slept great', 'It was okay', 'Barely slept'] },
  classes: { text: 'How are you feeling about classes today?', quick: ['Ready for it', 'A little stressed', 'Totally swamped'] },
  battery: { text: 'How’s your social battery right now?', quick: ['Fully charged', 'About half', 'Running on empty'] },
  want: { text: 'What sounds best for later?', quick: ['Going out', 'Relaxing', 'Studying'] },
};

/** Re-ask the current check-in question after answering something else. */
function reAsk(step: Step, ctx: DukeCtx): DukeMessage {
  // With no classes left today, the "classes" step asks about the plan instead.
  if (step === 'classes' && !classesOn(ctx.classes, ctx.now).some((c) => toMin(c.end) > minsNow(ctx.now))) {
    return msg('Anyway, what’s the plan for today?', { quick: ['Catching up on work', 'Want to get out', 'Just resting'] });
  }
  if (step === 'mood') return msg('Anyway, back to the check-in: how are you feeling today?', { widget: 'mood' });
  if (step === 'open') return msg('Anything else on your mind before I put together your day?', { quick: ['Nope, I’m good'] });
  const q = QUESTION[step as keyof typeof QUESTION];
  const lead = pick(['Anyway,', 'Okay, back to the check-in.', 'Back to you.']);
  return msg(`${lead} ${lead.endsWith(',') ? q.text[0].toLowerCase() + q.text.slice(1) : q.text}`, { quick: q.quick });
}

// ---------- Daily check-in ----------
export function openingMessages(ctx: DukeCtx): DukeMessage[] {
  const pod = partOfDay(ctx.now);
  const greet = pod === 'late' ? `Hey night owl ${ctx.firstName}!` : pod === 'morning' ? `Good morning, ${ctx.firstName}!` : pod === 'afternoon' ? `Hey ${ctx.firstName}, good afternoon!` : `Evening, ${ctx.firstName}!`;
  const streak = ctx.streak > 0 ? ` You’re on a ${ctx.streak}-day check-in streak.` : '';
  return [msg(`${greet}${streak} How are you feeling today? Slide it or just tell me in your own words.`, { widget: 'mood' })];
}

export function advance(ctx: DukeCtx, flow: Flow, answer: string): { flow: Flow; messages: DukeMessage[]; mood?: number } {
  // Off-ramps that work at any point in the check-in.
  const t = answer.toLowerCase();
  if (isCrisis(t)) return { flow, messages: crisis() };
  if (/\b(skip|not now|later|stop asking|no check ?-?in)\b/.test(t) && flow.step !== 'open') {
    return { flow: { ...flow, step: 'done' }, messages: [msg(pick(['No worries, we can skip it today.', 'Totally fine, skipping the check-in.'])), msg('I’m still here if you want to chat. Ask me about your classes, plans, or anything.', { quick: HELP_QUICK })] };
  }

  // Understand the answer for this step, or treat it as a side question.
  let value: string | null = answer;
  let mood: number | undefined;
  if (flow.step === 'mood') {
    const m = /^[1-5]$/.test(answer) ? Number(answer) : moodFromText(answer);
    if (m === null) return { flow, messages: [...respond(ctx, answer, true), reAsk('mood', ctx)] };
    mood = m;
    value = String(m);
  } else if (flow.step !== 'open') {
    // A question ("when am I free?") gets answered first, then Duke re-asks.
    value = answer.includes('?') ? null : interpret(flow.step, answer);
    if (value === null) return { flow, messages: [...respond(ctx, answer, true), reAsk(flow.step, ctx)] };
  }

  const answers = { ...flow.answers, [flow.step]: value };
  // "Good! When's my next class?" answers the check-in and the question.
  const side = flow.step !== 'open' && answer.includes('?') ? classAnswer(ctx, t) ?? [] : [];
  const go = (step: Step, messages: DukeMessage[]) => ({ flow: { ...flow, step, answers }, messages: [...side, ...messages], mood });
  const today = classesOn(ctx.classes, ctx.now);
  const moodN = Number(answers.mood ?? 3);

  switch (flow.step) {
    case 'mood': {
      const react =
        moodN >= 5 ? pick(['Love that energy!', 'Yesss, a great day.', 'That’s what I like to hear!'])
          : moodN === 4 ? pick(['Nice, a good day.', 'Love to hear it.', 'Good stuff.'])
          : moodN === 3 ? pick(['Okay is a totally fine place to be.', 'Got it, a middle-of-the-road day.'])
          : moodN === 2 ? pick(['Meh days happen. I’ve got you.', 'Thanks for being real with me.'])
          : pick(['I’m sorry it’s a rough one. I’m here.', 'Thanks for telling me. Let’s take it easy today.']);
      return go('sleep', [msg(`${react} ${QUESTION.sleep.text}`, { quick: QUESTION.sleep.quick })]);
    }
    case 'sleep': {
      const react = value === 'Barely slept' ? 'Oof, running on fumes. Coffee from E-Hall might be calling.' : value === 'Slept great' ? 'A rested Duke is a powerful Duke.' : 'Fair enough.';
      if (today.length) {
        const upcoming = today.filter((c) => toMin(c.end) > minsNow(ctx.now));
        if (upcoming.length) {
          const first = upcoming[0];
          const later = upcoming.length > 1 ? ` and ${upcoming.length - 1} more after that` : '';
          return go('classes', [msg(`${react} You’ve got ${first.code} at ${fmtClock(first.start)}${first.professor ? ` with ${first.professor}` : ''}${later}. ${QUESTION.classes.text}`, { quick: QUESTION.classes.quick })]);
        }
        return go('classes', [msg(`${react} Classes are done for today. How did they go?`, { quick: ['Pretty good', 'A little stressed', 'Totally swamped'] })]);
      }
      return go('classes', [msg(`${react} ${ctx.classes.length ? 'No classes today.' : 'You haven’t added your classes yet. You can add them in Settings so I can plan around them.'} What’s the plan?`, { quick: ['Catching up on work', 'Want to get out', 'Just resting'] })]);
    }
    case 'classes': {
      const react = value === 'Totally swamped' ? 'That’s a lot. One thing at a time. Study groups make it go faster and less lonely.' : value === 'A little stressed' ? 'Totally get it. Breaking it into small pieces helps.' : pick(['Nice.', 'Love that.', 'Good.']);
      return go('battery', [msg(`${react} Real talk: ${QUESTION.battery.text.toLowerCase()}`, { quick: QUESTION.battery.quick })]);
    }
    case 'battery': {
      const react = value === 'Running on empty' ? 'No pressure to people today then.' : value === 'Fully charged' ? 'Let’s put that energy to use.' : 'Good to know.';
      return go('want', [msg(`${react} ${QUESTION.want.text}`, { quick: QUESTION.want.quick })]);
    }
    case 'want': {
      // Suggest right away: "I want to study" -> "there’s a study group in 30 minutes".
      let vibe = value as Vibe;
      if (answers.battery === 'Running on empty' && vibe === 'Going out') vibe = 'Relaxing';
      const lastEnd = today.length ? dayStart(ctx.now) + toMin(today[today.length - 1].end) * 60000 : ctx.now;
      const ids = suggest(ctx, { vibe, after: Math.max(ctx.now, lastEnd - 10 * 60000) });
      const lead = vibe === 'Studying' ? 'Study mode, love it.' : vibe === 'Relaxing' ? 'A chill one, got it.' : 'Let’s get you out there.';
      const afterClass = today.length && lastEnd > ctx.now ? ` Your last class ends at ${fmtClock(today[today.length - 1].end)}, so I looked after that.` : '';
      return go('open', [
        ...pitchify(ctx, [msg(`${lead}${afterClass}`, { dropIds: ids })]),
        msg('Last one. Anything on your mind? Type whatever you want, I’m all ears.', { quick: ['Nope, I’m good'] }),
      ]);
    }
    case 'open': {
      const out: DukeMessage[] = [];
      if (!/^(nope|no|nah|nothing|i'?m good|all good)/i.test(answer.trim())) out.push(...respond(ctx, answer, true));
      out.push(...wrapUp(ctx, answers));
      return go('done', out);
    }
    default:
      return { flow, messages: respond(ctx, answer) };
  }
}

function wrapUp(ctx: DukeCtx, a: Partial<Record<Step, string>>): DukeMessage[] {
  const mood = Number(a.mood ?? 3);
  const out: DukeMessage[] = [];
  const lines: string[] = [];
  if (mood <= 2) lines.push('Thanks for being honest with me. Rough days happen, and you don’t have to push through them alone.');
  else if (mood >= 4) lines.push(ctx.streak >= 2 ? `That’s ${ctx.streak + 1} days in a row checking in. Proud of you.` : 'Love the energy today.');
  else lines.push('Thanks for checking in.');
  if (a.sleep === 'Barely slept') lines.push('Maybe skip the late-night stuff and get to bed a little earlier.');
  lines.push(`I’ll keep an eye out for ${a.want ? a.want.toLowerCase() : 'good'} drops for you.`);
  out.push(msg(lines.join(' ')));
  if (mood <= 2) out.push(msg('If you want to talk to a real person, the JMU Counseling Center is free and you can call any time. After hours, press 1 for the crisis line.', { widget: 'counseling' }));
  out.push(msg('I’m around all day. Ask me when your next class is, when you’re free, what’s happening tonight, or just vent.', { quick: HELP_QUICK }));
  return out;
}

// ---------- Free chat ----------
const isCrisis = (t: string) => /\b(kill myself|suicide|suicidal|end it all|end my life|want to die|hurt myself|self ?-?harm|cutting myself|no reason to live)\b/.test(t);
const crisis = () => [msg('I’m really glad you told me. You deserve support from a real person right now. Please call or text 988, or call the JMU Counseling Center (press 1 after hours). If you’re in danger, call 911.', { widget: 'counseling' })];

/** Questions about the student's own classes. Returns null if the text isn't about classes. */
function classAnswer(ctx: DukeCtx, t: string): DukeMessage[] | null {
  const { classes, now } = ctx;
  const named = mentionedClass(classes, t);
  const aboutClass = named || /\b(class|classes|schedule|lecture|lab|professor|prof|teacher|teaches|free|busy|next class|first class|last class|done with class|out of class|morning class|in class|am i done|done for the day|done today|done tomorrow)\b/.test(t);
  if (!aboutClass || /\bfree (stuff|food|things|events|swag|merch)\b/.test(t)) return null;
  if (!classes.length) {
    return [msg('You haven’t added any classes yet. Add them in Settings (class number and time, professor optional) and I can tell you when you’re free, when your next class is, and plan drops around them.')];
  }
  const when = dayFromText(t, now);

  // "who teaches ASL 101" / "who's my professor"
  if (/\b(who|professor|prof|teacher|teaches|instructor)\b/.test(t)) {
    if (named) return [msg(named.professor ? `${named.code} is with ${named.professor}.` : `You didn’t add a professor for ${named.code}. You can add one in Settings.`)];
    const withProf = classes.filter((c) => c.professor);
    if (withProf.length) return [msg(`Here’s who you have: ${withProf.map((c) => `${c.code} with ${c.professor}`).join(', ')}.`)];
    return [msg('You haven’t added any professors yet. It’s optional, but you can add them in Settings.')];
  }

  // "when is ASL 101" / "what time is my cs class"
  if (named) {
    const nxt = nextClass([named], now);
    const nextLine = nxt
      ? nxt.inProgress ? ' It’s happening right now!' : ` Next one is ${nxt.dayOffset === 0 ? 'today' : nxt.dayOffset === 1 ? 'tomorrow' : DAY_NAMES[new Date(nxt.start).getDay()]} at ${fmtClock(named.start)}${nxt.dayOffset === 0 ? ` (in ${duration(Math.round((nxt.start - now) / 60000))})` : ''}.`
      : '';
    const stress = /\b(hard|struggl|failing|fail|behind|confused|hate|lost|difficult|stressed|exam|test|quiz|midterm|final)\b/.test(t);
    const out = [msg(`${named.code} meets ${daysLabel(named.days)}, ${fmtClock(named.start)}–${fmtClock(named.end)}${named.professor ? ` with ${named.professor}` : ''}.${nextLine}`)];
    if (stress) out.push(msg(`${named.code} sounds rough right now. Office hours are underrated${named.professor ? ` (${named.professor} would probably love to see you)` : ''}, and a study group helps a ton:`, { dropIds: suggest(ctx, { vibe: 'Studying', tags: ['studygroup'] }) }));
    return out;
  }

  // "am I free at 3" / "am I free tomorrow" / "when am I free"
  if (/\b(free|busy|open|available|time to|break|gap)\b/.test(t)) {
    const day = when?.day ?? dayStart(now);
    const label = when?.label ?? 'today';
    const at = timeFromText(t);
    if (at !== null) {
      const clash = classesOn(classes, day).find((c) => at >= toMin(c.start) && at < toMin(c.end));
      return [msg(clash ? `Nope, you’re in ${clash.code} then (${fmtClock(clash.start)}–${fmtClock(clash.end)}).` : `Yep, you’re free at ${fmtMin(at)} ${label}.`)];
    }
    const windows = freeWindows(classes, day, now);
    if (!classesOn(classes, day).length) return [msg(`No classes ${label}, so you’re free all day. Want ideas?`, { quick: ['What’s happening tonight?', 'Find me a study drop'] })];
    if (!windows.length) return [msg(`${label === 'today' ? 'Today' : label} is packed with class. Hang in there.`)];
    const parts = windows.map(([s, e]) => (e >= 23 * 60 ? `after ${fmtMin(s)}` : `${fmtMin(s)}–${fmtMin(e)}`));
    return [msg(`${label === 'today' ? 'Today' : label === 'tomorrow' ? 'Tomorrow' : `On ${label}`} you’re free ${parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0]}.`)];
  }

  // "when's my next class" / "what's next"
  if (/\b(next|upcoming|coming up|when do i have|what time do i have)\b/.test(t) && !when) {
    const nxt = nextClass(classes, now);
    if (!nxt) return [msg('Nothing coming up this week. Enjoy it!')];
    if (nxt.inProgress) return [msg(`You’re in ${nxt.c.code} right now until ${fmtClock(nxt.c.end)}. Shouldn’t you be paying attention?`)];
    const mins = Math.round((nxt.start - now) / 60000);
    const dayWord = nxt.dayOffset === 0 ? `today at ${fmtClock(nxt.c.start)}, in ${duration(mins)}` : nxt.dayOffset === 1 ? `tomorrow at ${fmtClock(nxt.c.start)}` : `${DAY_NAMES[new Date(nxt.start).getDay()]} at ${fmtClock(nxt.c.start)}`;
    const tip = nxt.dayOffset === 0 && mins <= 15 ? ' Better start walking!' : nxt.dayOffset === 0 && mins >= 90 ? ' Plenty of time to grab food first.' : '';
    return [msg(`Next up is ${nxt.c.code}${nxt.c.professor ? ` with ${nxt.c.professor}` : ''} ${dayWord}.${tip}`)];
  }

  // "when am I done today" / "last class"
  if (/\b(done|last class|out of class|finish|end)\b/.test(t)) {
    const day = when?.day ?? dayStart(now);
    const list = classesOn(classes, day);
    if (!list.length) return [msg(`No classes ${when?.label ?? 'today'}!`)];
    const last = list[list.length - 1];
    const doneAlready = day === dayStart(now) && toMin(last.end) <= minsNow(now);
    return [msg(doneAlready ? `You’re already done for today. Last one was ${last.code}.` : `You’re done after ${last.code} at ${fmtClock(last.end)}${when && when.label !== 'today' ? ` on ${when.label}` : ''}.`)];
  }

  // "first class tomorrow" / "how early"
  if (/\b(first class|early|earliest|wake up|morning class)\b/.test(t)) {
    const day = when?.day ?? dayStart(now) + (minsNow(now) > 12 * 60 ? DAY : 0);
    const label = when?.label ?? (minsNow(now) > 12 * 60 ? 'tomorrow' : 'today');
    const list = classesOn(classes, day);
    return [msg(list.length ? `Your first class ${label} is ${list[0].code} at ${fmtClock(list[0].start)}.` : `No classes ${label}, so sleep in!`)];
  }

  // "how many classes" / "busiest day"
  if (/\b(how many|busiest|hardest day|worst day|lightest|easiest day|week)\b/.test(t)) {
    const perDay = [1, 2, 3, 4, 5].map((d) => ({ d, n: classes.filter((c) => c.days.includes(d)).length }));
    const busiest = [...perDay].sort((a, b) => b.n - a.n)[0];
    const off = perDay.filter((x) => x.n === 0).map((x) => DAY_NAMES[x.d]);
    return [msg(`You’re taking ${classes.length} ${classes.length === 1 ? 'class' : 'classes'}. ${busiest.n ? `${DAY_NAMES[busiest.d]} is your busiest day with ${busiest.n}.` : ''}${off.length ? ` No class on ${off.join(' or ')}.` : ''}`.trim())];
  }

  // "what classes do I have (today/tomorrow/friday)"
  const day = when?.day ?? dayStart(now);
  const label = when?.label ?? 'today';
  const list = classesOn(classes, day);
  if (!list.length) return [msg(pick([`No classes ${label}. Free day!`, `Nothing on the schedule ${label}.`]), { quick: ['What’s happening tonight?'] })];
  return [msg(`${label === 'today' ? 'Today' : label[0].toUpperCase() + label.slice(1)}: ${list.map(classLine).join(', ')}.`)];
}

const JMU_FACTS = [
  'Fun fact: JMU’s Duke Dog has been the mascot since 1972. The crown is non-negotiable.',
  'Fun fact: most of JMU’s buildings are made of bluestone, a limestone quarried right here in the Valley.',
  'Fun fact: the Arboretum has 125 acres of trails right on campus. Underrated study break.',
  'Fun fact: JMU was founded in 1908 as the State Normal and Industrial School for Women.',
];

const JOKES = [
  'Why did the Duke Dog sit in the shade? Because he didn’t want to be a hot dog.',
  'What do you call a dog who studies at Carrier all night? A lab.',
  'Why don’t dogs make good dancers? Two left feet. I have four, so I’m doing great.',
  'My favorite class is barketing.',
];

const TAG_WORDS: Record<string, string[]> = {
  coffee: ['coffee', 'latte', 'starbucks', 'caffeine'],
  boardgames: ['board game', 'board games', 'catan', 'cards'],
  gaming: ['gaming', 'video games', 'valorant', 'minecraft', 'smash', 'fortnite', 'league'],
  hiking: ['hike', 'hiking', 'trail', 'arboretum', 'mountains'],
  thrifting: ['thrift', 'thrifting', 'vintage'],
  livemusic: ['music', 'concert', 'concerts', 'show', 'band', 'open mic'],
  yoga: ['yoga', 'stretch', 'meditate', 'meditation'],
  pickup: ['basketball', 'soccer', 'pickup', 'frisbee', 'volleyball'],
  gym: ['gym', 'workout', 'lift', 'lifting', 'urec', 'run', 'running'],
  art: ['art', 'paint', 'painting', 'draw', 'drawing'],
  movienight: ['movie', 'movies', 'film'],
  gameday: ['game day', 'football', 'tailgate', 'dukes game'],
};

export function respond(ctx: DukeCtx, text: string, inFlow = false): DukeMessage[] {
  return pitchify(ctx, respondRaw(ctx, text, inFlow));
}

function respondRaw(ctx: DukeCtx, text: string, inFlow: boolean): DukeMessage[] {
  const t = text.toLowerCase().replace(/[’']/g, "'").trim();
  // Whole-word matching so short words like "hi" don't match inside "this".
  const has = (...w: string[]) => w.some((x) => new RegExp(`\\b${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(t));

  if (isCrisis(t)) return crisis();
  if (has('unsafe', 'emergency', 'being followed', 'someone is following', 'in danger', 'scared for my safety', 'assaulted', 'harassed')) {
    return [msg('Your safety comes first. If it’s an emergency, call 911 or JMU Police at 540-568-6911 right now. The shield button at the top has everything in one place.', { widget: 'emergency' })];
  }

  // Classes, schedule and free time.
  const cls = classAnswer(ctx, t);
  if (cls) return cls;

  // Feelings.
  const schoolwork = has('exam', 'exams', 'test', 'tests', 'midterm', 'midterms', 'final', 'finals', 'homework', 'paper', 'grade', 'grades', 'quiz', 'gpa');
  if (has('homesick', 'miss home', 'miss my family', 'miss my mom', 'miss my dog')) {
    return [msg('Homesickness is so real, and way more people feel it than talk about it. Calling home helps, and so does making this place feel a little more like yours. Something low-key with other Dukes:', { dropIds: suggest(ctx, { vibe: 'Relaxing', tags: ['meetpeople', 'cooking'] }) })];
  }
  if (has('lonely', 'alone', 'no friends', 'don\'t have friends', 'left out', 'nobody')) {
    return [
      msg('That feeling is so common, especially early on. You don’t have to be outgoing to make friends here. Small hangouts with a built-in activity are the easiest way in:', { dropIds: suggest(ctx, { tags: ['meetpeople'], limit: 3 }) }),
      msg('And if it keeps feeling heavy, the Counseling Center is free and easy to reach.', { widget: 'counseling' }),
    ];
  }
  if (has('roommate', 'roomie', 'suitemate')) {
    return [msg('Roommate stuff is tough because you can’t exactly escape it. A calm, direct convo usually goes better than letting it build up. Your RA can help mediate too. Want to get out of the room for a bit?', { dropIds: suggest(ctx, { vibe: 'Relaxing' }) })];
  }
  if (has('breakup', 'broke up', 'dumped', 'heartbroken', 'my ex')) {
    return [msg('Ugh, I’m sorry. Breakups are rough, and it’s okay to not be okay for a bit. Being around people (even quietly) helps more than you’d think:', { dropIds: suggest(ctx, { vibe: 'Relaxing', tags: ['meetpeople'] }) })];
  }
  if (has('procrastinating', 'procrastinate', 'procrastination', 'unmotivated', 'no motivation', 'can\'t focus', 'cant focus', 'distracted')) {
    return [msg(pick(['Try this: 25 minutes on, 5 off. Just start the first tiny piece.', 'Motivation shows up after you start, not before. Pick the smallest task and do just that.']) + ' Studying around other people helps too:', { dropIds: suggest(ctx, { vibe: 'Studying' }) })];
  }
  if (has('tired', 'exhausted', 'sleepy', 'no sleep', 'didn\'t sleep', 'burnt out', 'burned out', 'burnout')) {
    return [msg(pick(['Running on empty is no way to live. A 20-minute nap is a legit strategy.', 'Rest is productive too. Seriously.']) + (ctx.classes.length ? ' ' + (classAnswer(ctx, 'when am i free today')?.[0].text ?? '') : ''))];
  }
  if (has('sick', 'cold', 'flu', 'covid', 'fever')) {
    return [msg('Feel better! The University Health Center is on campus if you need to see someone. Rest up, drink water, and let your professors know if you’ll miss class.')];
  }
  if (has('sad', 'anxious', 'anxiety', 'overwhelmed', 'depressed', 'stressed', 'stress', 'panic', 'nervous', 'worried', 'scared', 'upset', 'frustrated', 'angry', 'mad')) {
    if (schoolwork) return [msg('Totally normal to feel that way about school. You’ve got this. Studying with other people helps a lot, and it’s less lonely:', { dropIds: suggest(ctx, { vibe: 'Studying' }) })];
    return [
      msg('That sounds like a lot. Want to take something off your plate? A slow walk or a chill hangout can help reset.', { dropIds: suggest(ctx, { vibe: 'Relaxing', tags: ['wellness'] }) }),
      msg('And if it keeps feeling heavy, the Counseling Center is free and easy to reach.', { widget: 'counseling' }),
    ];
  }
  if (has('happy', 'excited', 'great day', 'good day', 'aced', 'passed', 'got an a', 'crushed it', 'nailed it')) {
    return [msg(pick(['LET’S GO! Proud of you.', 'Love that for you!', 'That’s huge. Celebrate a little!']), { quick: ['What’s happening tonight?'] })];
  }

  // Plans and drops.
  if (has('my plans', 'what am i doing', 'my drops', 'what did i join', 'going to later', 'what am i going to')) {
    const mine = ctx.drops.filter((d) => ctx.joinedIds.includes(d.id) && d.start + d.durationMin * 60000 > ctx.now).sort((a, b) => a.start - b.start);
    if (!mine.length) return [msg('You haven’t joined any drops yet. Here are a couple I think you’d like:', { dropIds: suggest(ctx, { limit: 2 }) })];
    return [msg(`You’re going to ${mine.length} ${mine.length === 1 ? 'drop' : 'drops'}:`, { dropIds: mine.slice(0, 3).map((d) => d.id) })];
  }
  if (has('host', 'hosting', 'make a drop', 'create a drop', 'start a drop', 'post a drop')) {
    return [msg('Hosting is easy: tap Host on the Drops tab, answer a few quick questions, then pick a spot on the map and a time. Drops need at least 3 people and have to be in a public place.')];
  }

  // Food and coffee.
  if (has('hungry', 'starving', 'food', 'eat', 'eating', 'dinner', 'lunch', 'breakfast', 'snack', 'cook out', 'cookout', 'd-hall', 'dhall', 'e-hall', 'ehall', 'festival', 'pizza', 'wings')) {
    return [msg(pick(['Say less. Food drops coming up:', 'A Duke has to eat. Here’s what’s cooking:', 'Same honestly. Try one of these:']), { dropIds: suggest(ctx, { tags: ['foodrun', 'coffee', 'latenight'] }) })];
  }

  // Study.
  if (schoolwork || has('studying', 'study', 'hw', 'problem set', 'essay', 'library', 'carrier', 'rose library')) {
    return [msg('Study mode. Grinding with other people makes it go faster:', { dropIds: suggest(ctx, { vibe: 'Studying' }) })];
  }

  // Specific interests.
  for (const [tag, words] of Object.entries(TAG_WORDS)) {
    if (has(...words)) {
      const ids = suggest(ctx, { tags: [tag], limit: 2 });
      return [msg(ids.length ? pick([`Ooh, ${tag === 'gameday' ? 'Dukes game day' : words[0]}! Here’s what I found:`, `I can work with that. Check these out:`]) : `Nothing ${words[0]}-related right now. You could host one!`, { dropIds: ids })];
    }
  }

  if (has('go out', 'going out', 'want to go out', 'get out')) {
    return [msg('Let’s get you out there:', { dropIds: suggest(ctx, { vibe: 'Going out' }) })];
  }
  if (has('relax', 'relaxing', 'chill', 'low key', 'lowkey', 'unwind')) {
    return [msg('Something chill, got it:', { dropIds: suggest(ctx, { vibe: 'Relaxing' }) })];
  }
  if (has('bored', 'tonight', 'do something', 'plans', 'happening', 'weekend', 'fun', 'what should i do', 'anything to do')) {
    return [msg(pick(['Here’s what’s happening that fits you:', 'Bored? Not on my watch.', 'Got a few ideas for you:']), { dropIds: suggest(ctx, { vibe: has('chill', 'relax') ? 'Relaxing' : undefined, limit: 3 }) })];
  }
  if (has('friend', 'friends', 'meet', 'people', 'social', 'make friends')) {
    return [msg('Meeting people is way easier with a reason to show up. Try one of these:', { dropIds: suggest(ctx, { tags: ['meetpeople'] }) })];
  }
  if (has('broke', 'no money', 'cheap', 'free stuff', 'money')) {
    return [msg('Every drop on DukeDrop is free. Here are some that won’t cost a thing:', { dropIds: suggest(ctx, { vibe: 'Relaxing', limit: 2 }) })];
  }

  // About Duke and small talk.
  if (has('who are you', 'what are you', 'what can you do', 'help', 'what do you do', 'commands')) {
    return [msg(`I’m Duke, your check-in buddy! I can tell you when your next class is, when you’re free, who teaches what, find drops that fit your schedule, or just listen. Try one:`, { quick: HELP_QUICK })];
  }
  if (has('how are you', 'how\'s it going', 'hows it going', 'how you doing', 'wyd', 'what are you doing', 'how about you')) {
    return [msg(pick(['Living my best life on this blanket. How about you?', 'Just napping and guarding the Quad. You?', 'Great now that you’re here! What’s up?']))];
  }
  if (has('joke', 'funny', 'make me laugh')) return [msg(pick(JOKES), { quick: ['Another one', 'Tell me a JMU fact'] })];
  if (has('another one')) return [msg(pick(JOKES))];
  if (has('fact', 'jmu', 'trivia', 'duke dog', 'mascot')) return [msg(pick(JMU_FACTS), { quick: ['Another fact', 'Tell me a joke'] })];
  if (has('good boy', 'good dog', 'love you', 'best dog', 'cute', 'pet')) return [msg(pick(['*tail wags aggressively*', 'Stop, I’m blushing under all this fur.', 'You’re pretty great yourself.']))];
  if (has('bad dog', 'shut up', 'useless', 'dumb', 'stupid', 'hate you')) return [msg(pick(['Ouch. Rough day? I’m still here for you.', 'I’ll try to do better. What do you need?']))];
  if (has('streak')) return [msg(ctx.streak > 0 ? `You’re on a ${ctx.streak}-day check-in streak. Keep it going!` : 'No streak yet. Check in tomorrow morning to start one!')];
  if (has('thank', 'thanks', 'thx', 'ty', 'appreciate')) return [msg(pick(['Anytime! Go Dukes.', 'Of course. That’s what I’m here for.', 'Always.']))];
  if (has('bye', 'goodnight', 'good night', 'gn', 'later', 'cya', 'see ya', 'ttyl')) {
    return [msg(partOfDay(ctx.now) === 'late' || has('goodnight', 'good night', 'gn') ? `Goodnight ${ctx.firstName}! Get some rest.` : pick(['See ya! Go Dukes.', `Later, ${ctx.firstName}!`]))];
  }
  if (has('hi', 'hey', 'hello', 'sup', 'yo', 'hiya', 'howdy', 'good morning', 'morning')) {
    return [msg(pick([`Hey ${ctx.firstName}! What’s up?`, `Hi ${ctx.firstName}! What can I help with?`, `Yo ${ctx.firstName}!`]), { quick: HELP_QUICK })];
  }
  if (has('yes', 'yeah', 'yep', 'sure', 'ok', 'okay')) return [msg('Cool. What do you want to do?', { quick: HELP_QUICK })];
  if (has('no', 'nah', 'nope')) return [msg('All good. I’m here if you need me.')];

  // Fallback.
  if (inFlow) return [msg(pick(['Thanks for sharing that with me.', 'Noted. I hear you.', 'Got it.']))];
  const joined = ctx.drops.filter((d) => ctx.joinedIds.includes(d.id) && d.start > ctx.now).sort((a, b) => a.start - b.start)[0];
  if (/\?$/.test(t)) {
    return [msg('Hmm, I’m not sure about that one. I’m best with your classes, your free time, food, and finding drops. Try:', { quick: HELP_QUICK })];
  }
  return [
    msg(
      joined && Math.random() < 0.4
        ? `Got it. Also, don’t forget you’re going to ${joined.title} later!`
        : pick(['Got it. Tell me more?', 'I hear you. What would make today a little better?', 'Mm, I’m listening.', 'Thanks for telling me. Anything I can help you find?']),
      { quick: ['What’s happening tonight?', 'When am I free?', 'I need to study'] },
    ),
  ];
}
