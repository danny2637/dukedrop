/**
 * Duke Dog: a scripted, personalized check-in buddy. No AI service; everything runs on-device.
 * It uses the student's name, the classes they added, interests, vibes and joined drops.
 */
import type { ClassMeeting, Drop, DukeMessage, Vibe } from '../types';

export interface DukeCtx {
  firstName: string;
  year: string;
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

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
export const fmtClock = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

export function classesOn(classes: ClassMeeting[], t: number) {
  const day = new Date(t).getDay();
  return classes.filter((c) => c.days.includes(day)).sort((a, b) => toMin(a.start) - toMin(b.start));
}

/** Does [start, end) overlap any class meeting? Returns the class if so. */
export function classConflict(classes: ClassMeeting[], start: number, end: number): ClassMeeting | undefined {
  for (let t = new Date(start).setHours(0, 0, 0, 0); t < end; t += 86400000) {
    for (const c of classesOn(classes, t)) {
      const cs = t + toMin(c.start) * 60000;
      const ce = t + toMin(c.end) * 60000;
      if (start < ce && end > cs) return c;
    }
  }
  return undefined;
}

function partOfDay(now: number) {
  const h = new Date(now).getHours();
  if (h < 5) return 'late';
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

export function suggest(ctx: DukeCtx, opts: { vibe?: Vibe; tags?: string[]; after?: number; limit?: number } = {}) {
  const after = opts.after ?? ctx.now;
  const list = ctx.drops
    .filter((d) => d.start > after && d.start - ctx.now < 3 * 86400000)
    .filter((d) => ctx.spotsLeft(d) > 0 && !ctx.joinedIds.includes(d.id))
    .filter((d) => !classConflict(ctx.classes, d.start, d.start + d.durationMin * 60000))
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

// ---------- Daily check-in ----------
export function openingMessages(ctx: DukeCtx): DukeMessage[] {
  const pod = partOfDay(ctx.now);
  const greet = pod === 'late' ? `Hey night owl ${ctx.firstName}!` : pod === 'morning' ? `Good morning, ${ctx.firstName}!` : pod === 'afternoon' ? `Hey ${ctx.firstName}, good afternoon!` : `Evening, ${ctx.firstName}!`;
  const streak = ctx.streak > 0 ? ` You’re on a ${ctx.streak}-day check-in streak.` : '';
  return [msg(`${greet}${streak} How are you feeling today?`, { widget: 'mood' })];
}

export function advance(ctx: DukeCtx, flow: Flow, answer: string): { flow: Flow; messages: DukeMessage[] } {
  const answers = { ...flow.answers, [flow.step]: answer };
  const go = (step: Step, messages: DukeMessage[]) => ({ flow: { ...flow, step, answers }, messages });
  const today = classesOn(ctx.classes, ctx.now);
  const mood = Number(answers.mood ?? 3);

  switch (flow.step) {
    case 'mood': {
      const react =
        mood >= 4 ? pick(['Love that energy!', 'Yesss, a good day.', 'That’s what I like to hear.']) : mood === 3 ? pick(['Okay is a totally fine place to be.', 'Got it, a middle-of-the-road day.']) : pick(['I’m sorry it’s a rough one. I’m here.', 'Thanks for telling me. Let’s take it easy today.']);
      return go('sleep', [msg(`${react} How’d you sleep last night?`, { quick: ['Slept great', 'It was okay', 'Barely slept'] })]);
    }
    case 'sleep': {
      const react = answer === 'Barely slept' ? 'Oof, running on fumes. Coffee from E-Hall might be calling.' : answer === 'Slept great' ? 'A rested Duke is a powerful Duke.' : 'Fair enough.';
      if (today.length) {
        const first = today[0];
        const later = today.length > 1 ? ` and ${today.length - 1} more after that` : '';
        return go('classes', [msg(`${react} You’ve got ${first.code} at ${fmtClock(first.start)}${first.professor ? ` with ${first.professor}` : ''}${later}. How are you feeling about classes today?`, { quick: ['Ready for it', 'A little stressed', 'Totally swamped'] })]);
      }
      return go('classes', [msg(`${react} ${ctx.classes.length ? 'No classes today.' : 'You haven’t added your classes yet. You can add them in Settings so I can plan around them.'} What’s the plan?`, { quick: ['Catching up on work', 'Want to get out', 'Just resting'] })]);
    }
    case 'classes': {
      const stressed = /stress|swamp|work/i.test(answer);
      const react = stressed ? 'Totally get it. Breaking it into small pieces helps, and study groups make it less lonely.' : 'Nice.';
      return go('battery', [msg(`${react} Real talk: how’s your social battery right now?`, { quick: ['Fully charged', 'About half', 'Running on empty'] })]);
    }
    case 'battery': {
      const low = /empty/i.test(answer);
      return go('want', [msg(`${low ? 'No pressure to people today then.' : 'Good to know.'} What sounds best for later?`, { quick: ['Going out', 'Relaxing', 'Studying'] })]);
    }
    case 'want':
      return go('open', [msg('Last one. Anything on your mind? Type whatever you want, I’m all ears.', { quick: ['Nope, I’m good'] })]);
    case 'open': {
      const out: DukeMessage[] = [];
      if (answer !== 'Nope, I’m good') out.push(...respond(ctx, answer, true));
      out.push(...wrapUp(ctx, answers));
      return go('done', out);
    }
    default:
      return { flow, messages: respond(ctx, answer) };
  }
}

function wrapUp(ctx: DukeCtx, a: Partial<Record<Step, string>>): DukeMessage[] {
  const mood = Number(a.mood ?? 3);
  const today = classesOn(ctx.classes, ctx.now);
  const lastEnd = today.length ? new Date(ctx.now).setHours(0, 0, 0, 0) + toMin(today[today.length - 1].end) * 60000 : ctx.now;
  let vibe = (a.want as Vibe) || undefined;
  if (/empty/i.test(a.battery ?? '') && vibe === 'Going out') vibe = 'Relaxing';
  const ids = suggest(ctx, { vibe, after: Math.max(ctx.now, lastEnd) });
  const out: DukeMessage[] = [];

  const lines: string[] = [];
  if (mood <= 2) lines.push('Thanks for being honest with me. Rough days happen, and you don’t have to push through them alone.');
  else if (mood >= 4) lines.push(ctx.streak >= 2 ? `That’s ${ctx.streak + 1} days in a row checking in. Proud of you.` : 'Love the energy today.');
  else lines.push('Thanks for checking in.');
  if (a.sleep === 'Barely slept') lines.push('Maybe skip the late-night stuff and get to bed a little earlier.');
  if (today.length) lines.push(`Your last class wraps at ${fmtClock(today[today.length - 1].end)}, so I looked for things after that.`);
  out.push(msg(`${lines.join(' ')} ${ids.length ? `Here’s what I’d try${vibe ? ` for ${vibe.toLowerCase()}` : ''}:` : 'Nothing fits perfectly right now, but check the Drops tab later!'}`, { dropIds: ids }));
  if (mood <= 2) out.push(msg('If you want to talk to a real person, the JMU Counseling Center is free and you can call any time. After hours, press 1 for the crisis line.', { widget: 'counseling' }));
  out.push(msg('I’m always here. Ask me what’s happening tonight, what classes you have, or just vent.'));
  return out;
}

// ---------- Free chat ----------
export function respond(ctx: DukeCtx, text: string, inFlow = false): DukeMessage[] {
  const t = text.toLowerCase();
  // Whole-word matching so short words like "hi" don't match inside "this".
  const has = (...w: string[]) => w.some((x) => new RegExp(`\\b${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(t));

  if (has('kill myself', 'suicide', 'end it', 'hurt myself', 'self harm', 'self-harm')) {
    return [msg('I’m really glad you told me. You deserve support right now from a real person. Please call or text 988, or call the JMU Counseling Center (press 1 after hours). If you’re in danger, call 911.', { widget: 'counseling' })];
  }
  const schoolwork = has('exam', 'exams', 'test', 'tests', 'midterm', 'midterms', 'final', 'finals', 'class', 'homework', 'paper', 'grade', 'grades');
  if (has('sad', 'anxious', 'anxiety', 'overwhelmed', 'depressed', 'stressed', 'stress', 'panic', 'homesick', 'lonely', 'alone', 'nervous', 'worried', 'scared')) {
    const lonely = has('lonely', 'alone', 'homesick');
    if (schoolwork && !lonely) {
      return [msg('Totally normal to feel that way before an exam. You’ve got this. Studying with other people helps a lot, and it’s less lonely. Here are a couple of study drops:', { dropIds: suggest(ctx, { vibe: 'Studying' }) })];
    }
    const ids = suggest(ctx, { vibe: 'Relaxing', tags: lonely ? ['meetpeople'] : ['wellness'] });
    return [
      msg(lonely ? 'That feeling is so common, especially this semester. Small low-key hangouts are a good way in. No pressure to talk a lot.' : 'That sounds like a lot. Want to take something off your plate? A slow walk or a chill hangout can help reset.', { dropIds: ids }),
      msg('And if it keeps feeling heavy, the Counseling Center is free and easy to reach.', { widget: 'counseling' }),
    ];
  }
  if (has('hungry', 'starving', 'food', 'eat', 'eating', 'dinner', 'lunch', 'snack', 'cook out', 'cookout')) {
    return [msg('Say less. Food drops coming up:', { dropIds: suggest(ctx, { tags: ['foodrun', 'coffee'] }) })];
  }
  if (has('exam', 'exams', 'test', 'tests', 'midterm', 'midterms', 'final', 'finals', 'studying', 'study', 'homework', 'hw', 'problem set', 'paper', 'essay')) {
    return [msg('Study mode. Grinding with other people makes it go faster:', { dropIds: suggest(ctx, { vibe: 'Studying' }) })];
  }
  if (has('class', 'schedule', 'today')) {
    const today = classesOn(ctx.classes, ctx.now);
    if (!ctx.classes.length) return [msg('You haven’t added any classes yet. Add them in Settings and I’ll plan around them.')];
    if (!today.length) return [msg('No classes today. Free day!')];
    return [msg(`Here’s your day: ${today.map((c) => `${c.code} at ${fmtClock(c.start)}${c.professor ? ` with ${c.professor}` : ''}`).join(', ')}.`)];
  }
  if (has('bored', 'tonight', 'do something', 'plans', 'happening', 'weekend', 'fun')) {
    return [msg('Here’s what’s happening that fits you:', { dropIds: suggest(ctx, { vibe: has('chill', 'relax') ? 'Relaxing' : undefined, limit: 3 }) })];
  }
  if (has('gym', 'workout', 'basketball', 'run', 'sport', 'climb')) {
    return [msg('Let’s get moving:', { dropIds: suggest(ctx, { tags: ['gym', 'pickup'] }) })];
  }
  if (has('friend', 'meet', 'people', 'social')) {
    return [msg('Meeting people is way easier with a reason to show up. Try one of these:', { dropIds: suggest(ctx, { tags: ['meetpeople'] }) })];
  }
  if (has('thank', 'thx', 'ty')) return [msg(pick(['Anytime! Go Dukes.', 'Of course. That’s what I’m here for.']))];
  if (has('hi', 'hey', 'hello', 'sup', 'yo')) return [msg(`Hey ${ctx.firstName}! What’s up?`, { quick: ['What’s happening tonight?', 'What classes do I have?', 'I’m stressed'] })];

  const joined = ctx.drops.filter((d) => ctx.joinedIds.includes(d.id) && d.start > ctx.now).sort((a, b) => a.start - b.start)[0];
  return [
    msg(
      inFlow
        ? 'Thanks for sharing that with me.'
        : joined
          ? `Got it. Also, don’t forget you’re going to ${joined.title} later!`
          : pick(['Got it. Tell me more?', 'I hear you. What would make today a little better?', 'Thanks for telling me. Anything I can help you find?']),
      inFlow ? {} : { quick: ['What’s happening tonight?', 'I’m hungry', 'I need to study'] },
    ),
  ];
}
