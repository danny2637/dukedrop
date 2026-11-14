import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ChatMessage, ForumPost, Level, Quest, Report, Stamp, Suggestion } from '../types';
import { MOCK_STUDENT, SEED_QUESTS, SEED_STAMPS } from '../data/mock';
import { dayKey } from '../lib/time';

const STORAGE_KEY = 'sidequest-state-v1';

export interface UserProfile {
  loggedIn: boolean;
  onboarded: boolean;
  firstName: string;
  year: string;
  major: string;
  interests: string[];
  comfort: Level;
}

export interface Settings {
  notifications: boolean;
  dark: boolean;
  demoMode: boolean; // quest check-in always enabled
}

export interface PersistedState {
  user: UserProfile;
  settings: Settings;
  joined: string[];
  left: string[]; // seed quests the user left (none by default)
  customQuests: Quest[];
  messages: Record<string, ChatMessage[]>;
  flagged: string[];
  checkedIn: string[];
  stamps: Stamp[];
  checkins: Record<string, number>; // dayKey -> 1..5
  journal: Record<string, string>;
  posts: ForumPost[]; // user-created posts
  replies: Record<string, ForumPost['replies']>; // user replies on any post
  upvoted: string[];
  suggestions: Suggestion[];
  crew: string[];
  blocked: string[];
  reports: Report[];
  host: { onboarded: boolean; reportCount: number };
  updatePhotos: Record<string, string>;
}

const initialState = (): PersistedState => ({
  user: { loggedIn: false, onboarded: false, firstName: '', year: '', major: '', interests: [], comfort: 'Social' },
  settings: { notifications: true, dark: false, demoMode: true },
  joined: [],
  left: [],
  customQuests: [],
  messages: {},
  flagged: [],
  checkedIn: [],
  stamps: SEED_STAMPS,
  checkins: seedCheckins(),
  journal: {},
  posts: [],
  replies: {},
  upvoted: [],
  suggestions: [],
  crew: ['p1'],
  blocked: [],
  reports: [],
  host: { onboarded: false, reportCount: 0 },
  updatePhotos: {},
});

/** Pre-fill the two previous days so the streak counter has something to build on. */
function seedCheckins() {
  const out: Record<string, number> = {};
  out[dayKey(Date.now() - 86400000)] = 4;
  out[dayKey(Date.now() - 2 * 86400000)] = 3;
  return out;
}

function load(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState();
    return { ...initialState(), ...JSON.parse(raw) };
  } catch {
    return initialState();
  }
}

const uid = () => Math.random().toString(36).slice(2, 10);

function useStoreValue() {
  const [state, setState] = useState<PersistedState>(load);
  const [dropVisible, setDropVisible] = useState(false);
  const dropShownRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Usually a quota error from large photos; the app keeps working in memory.
      console.warn('Could not save to localStorage', e);
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.settings.dark);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', state.settings.dark ? '#1a1420' : '#450084');
  }, [state.settings.dark]);

  const patch = useCallback((fn: (s: PersistedState) => Partial<PersistedState>) => {
    setState((s) => ({ ...s, ...fn(s) }));
  }, []);

  const quests = useMemo(() => [...state.customQuests, ...SEED_QUESTS], [state.customQuests]);

  const isJoined = useCallback((id: string) => state.joined.includes(id), [state.joined]);

  const spotsLeft = useCallback(
    (q: Quest) => Math.max(0, q.capacity - q.memberIds.length - (state.joined.includes(q.id) ? 1 : 0)),
    [state.joined],
  );

  const actions = useMemo(
    () => ({
      login: () =>
        patch((s) => ({
          user: { ...s.user, loggedIn: true, firstName: s.user.firstName || MOCK_STUDENT.firstName, year: s.user.year || MOCK_STUDENT.year, major: s.user.major || MOCK_STUDENT.major },
        })),
      finishOnboarding: (interests: string[], comfort: Level) =>
        patch((s) => ({ user: { ...s.user, interests, comfort, onboarded: true } })),
      updateUser: (u: Partial<UserProfile>) => patch((s) => ({ user: { ...s.user, ...u } })),
      updateSettings: (u: Partial<Settings>) => patch((s) => ({ settings: { ...s.settings, ...u } })),
      signOut: () => patch((s) => ({ user: { ...s.user, loggedIn: false, onboarded: false } })),
      resetDemo: () => {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          /* ignore */
        }
        dropShownRef.current = false;
        setState(initialState());
      },
      join: (id: string) => patch((s) => ({ joined: s.joined.includes(id) ? s.joined : [...s.joined, id] })),
      leave: (id: string) => patch((s) => ({ joined: s.joined.filter((x) => x !== id) })),
      addQuest: (q: Quest) => patch((s) => ({ customQuests: [q, ...s.customQuests], joined: [...s.joined, q.id] })),
      sendMessage: (questId: string, text: string) =>
        patch((s) => ({
          messages: { ...s.messages, [questId]: [...(s.messages[questId] ?? []), { id: uid(), authorId: 'me', text, at: Date.now() }] },
        })),
      flagQuest: (id: string) => patch((s) => ({ flagged: s.flagged.includes(id) ? s.flagged : [...s.flagged, id] })),
      completeQuest: (q: Quest, photo?: string) =>
        patch((s) => ({
          checkedIn: [...s.checkedIn, q.id],
          stamps: [{ id: uid(), questId: q.id, title: q.title, emoji: q.emoji, art: q.art, photo, tags: q.tags, at: Date.now() }, ...s.stamps],
        })),
      setCheckin: (mood: number, note?: string) =>
        patch((s) => ({
          checkins: { ...s.checkins, [dayKey()]: mood },
          journal: note ? { ...s.journal, [dayKey()]: note } : s.journal,
        })),
      saveJournal: (note: string) => patch((s) => ({ journal: { ...s.journal, [dayKey()]: note } })),
      addPost: (p: Omit<ForumPost, 'id' | 'at' | 'upvotes' | 'replies' | 'authorId'>) => {
        const id = uid();
        patch((s) => ({ posts: [{ ...p, id, authorId: 'me', at: Date.now(), upvotes: 1, replies: [] }, ...s.posts], upvoted: [...s.upvoted, id] }));
        return id;
      },
      addReply: (postId: string, text: string) =>
        patch((s) => ({ replies: { ...s.replies, [postId]: [...(s.replies[postId] ?? []), { id: uid(), authorId: 'me', text, at: Date.now() }] } })),
      toggleUpvote: (postId: string) =>
        patch((s) => ({ upvoted: s.upvoted.includes(postId) ? s.upvoted.filter((x) => x !== postId) : [...s.upvoted, postId] })),
      addSuggestion: (idea: string, when: string) => patch((s) => ({ suggestions: [{ id: uid(), idea, when, at: Date.now() }, ...s.suggestions] })),
      toggleCrew: (pid: string) => patch((s) => ({ crew: s.crew.includes(pid) ? s.crew.filter((x) => x !== pid) : [...s.crew, pid] })),
      block: (pid: string) => patch((s) => ({ blocked: s.blocked.includes(pid) ? s.blocked : [...s.blocked, pid], crew: s.crew.filter((x) => x !== pid) })),
      unblock: (pid: string) => patch((s) => ({ blocked: s.blocked.filter((x) => x !== pid) })),
      addReport: (r: Omit<Report, 'id' | 'at'>) => patch((s) => ({ reports: [{ ...r, id: uid(), at: Date.now() }, ...s.reports] })),
      finishHostOnboarding: () => patch((s) => ({ host: { ...s.host, onboarded: true } })),
      setHostReports: (n: number) => patch((s) => ({ host: { ...s.host, reportCount: n } })),
      setUpdatePhoto: (questId: string, photo: string) => patch((s) => ({ updatePhotos: { ...s.updatePhotos, [questId]: photo } })),
      showDrop: () => setDropVisible(true),
      hideDrop: () => setDropVisible(false),
      /** Auto-trigger the quest drop once per session. */
      scheduleDrop: () => {
        if (dropShownRef.current) return () => {};
        const t = window.setTimeout(() => {
          dropShownRef.current = true;
          setDropVisible(true);
        }, 20_000);
        return () => window.clearTimeout(t);
      },
    }),
    [patch],
  );

  return { state, quests, isJoined, spotsLeft, dropVisible, ...actions };
}

type Store = ReturnType<typeof useStoreValue>;
const Ctx = createContext<Store | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue();
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside AppStoreProvider');
  return v;
}

/** Consecutive days with a check-in, ending today (or yesterday if today isn't logged yet). */
export function computeStreak(checkins: Record<string, number>) {
  let streak = 0;
  let t = Date.now();
  if (!checkins[dayKey(t)]) t -= 86400000;
  while (checkins[dayKey(t)]) {
    streak++;
    t -= 86400000;
  }
  return streak;
}
