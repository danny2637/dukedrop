import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ChatMessage, ClassMeeting, Drop, DukeMessage, ForumPost, ForumReply, Person, Report, Vibe } from '../types';
import { PEOPLE, SEED_DROPS, SEED_POSTS } from '../data/mock';
import { dayKey } from '../lib/time';
import { advance, openingMessages, respond, type DukeCtx, type Flow } from '../lib/duke';

const STORAGE_KEY = 'dukedrop-v1';
const SESSION_KEY = 'dukedrop-current-account';
const LAST_KEY = 'dukedrop-last-account';

/** Data every account on this device can see (drops, joins, chats, forum). */
export interface SharedState {
  users: Person[];
  drops: Drop[];
  posts: ForumPost[];
  joins: Record<string, string[]>;
  chats: Record<string, ChatMessage[]>;
  replies: Record<string, ForumReply[]>;
  photos: Record<string, { authorId: string; photo: string; at: number }[]>;
}
const emptyShared = (): SharedState => ({ users: [], drops: [], posts: [], joins: {}, chats: {}, replies: {}, photos: {} });

export interface Account {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  year: string;
  major: string;
  housing: string;
  transport: string;
  pronouns: string;
  bio: string;
  pfp?: string;
  photos: string[];
  interests: string[];
  vibes: Vibe[];
  groupSize: string;
  goals: string[];
  battery: string;
  classes: ClassMeeting[];
  syncedAt: number;
  color: string;
  createdAt: number;
}

export interface Settings {
  notifications: boolean;
  dark: boolean;
  demoMode: boolean;
}

export interface PrivateData {
  settings: Settings;
  checkins: Record<string, number>;
  duke: { messages: DukeMessage[]; flow: Flow | null };
  blocked: string[];
  host: { onboarded: boolean; reportCount: number };
  reports: Report[];
  popupDay?: string;
  checkedIn: string[];
  flagged: string[];
  updatePhotos: Record<string, string>;
}

interface Persisted {
  accounts: Record<string, Account>;
  privates: Record<string, PrivateData>;
  currentId: string | null;
  shared: SharedState;
}

const COLORS = ['#C9B8E8', '#E8B4C8', '#B8D4E8', '#B8E8C4', '#F2C6A8', '#E8D4A8', '#D4E8A8'];
export const uid = (p = 'u') => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

const newPrivate = (): PrivateData => ({
  settings: { notifications: true, dark: false, demoMode: true },
  checkins: {},
  duke: { messages: [], flow: null },
  blocked: [],
  host: { onboarded: false, reportCount: 0 },
  reports: [],
  checkedIn: [],
  flagged: [],
  updatePhotos: {},
});

function load(): Persisted {
  const fresh: Persisted = { accounts: {}, privates: {}, currentId: null, shared: emptyShared() };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data: Persisted = raw ? { ...fresh, ...JSON.parse(raw) } : fresh;
    data.shared = { ...emptyShared(), ...data.shared };
    // Each browser tab can be signed in to a different account (handy for demoing host -> join).
    const tabId = sessionStorage.getItem(SESSION_KEY) ?? localStorage.getItem(LAST_KEY);
    data.currentId = tabId && data.accounts[tabId] ? tabId : null;
    return data;
  } catch {
    return fresh;
  }
}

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

function useStoreValue() {
  const [state, setState] = useState<Persisted>(load);
  const [banner, setBanner] = useState<string | null>(null);
  const seenDrops = useRef<Set<string> | null>(null);
  const dropTimerUsed = useRef(false);

  const account = state.currentId ? state.accounts[state.currentId] : null;
  const priv = (state.currentId && state.privates[state.currentId]) || newPrivate();
  const me = account?.id ?? '';

  // ---- persistence + theme ----
  useEffect(() => {
    try {
      // The signed-in account is per tab, so it is kept out of the shared save (otherwise tabs ping-pong).
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, currentId: null }));
      sessionStorage.setItem(SESSION_KEY, state.currentId ?? '');
      localStorage.setItem(LAST_KEY, state.currentId ?? '');
    } catch (e) {
      console.warn('Could not save to localStorage', e);
    }
  }, [state]);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', priv.settings.dark);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', priv.settings.dark ? '#1a1420' : '#450084');
  }, [priv.settings.dark]);

  const setPriv = useCallback(
    (fn: (p: PrivateData) => Partial<PrivateData>) =>
      setState((s) => {
        if (!s.currentId) return s;
        const cur = s.privates[s.currentId] ?? newPrivate();
        return { ...s, privates: { ...s.privates, [s.currentId]: { ...cur, ...fn(cur) } } };
      }),
    [],
  );
  const setShared = useCallback((fn: (sh: SharedState) => Partial<SharedState>) => setState((s) => ({ ...s, shared: { ...s.shared, ...fn(s.shared) } })), []);

  // ---- live updates between tabs/windows on this device ----
  const refresh = useCallback(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const other = JSON.parse(raw) as Persisted;
      setState((s) => ({ ...s, accounts: other.accounts ?? s.accounts, privates: { ...other.privates, ...(s.currentId ? { [s.currentId]: s.privates[s.currentId] } : {}) }, shared: { ...emptyShared(), ...other.shared } }));
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && refresh();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [refresh]);

  // Announce drops other students just posted.
  useEffect(() => {
    const ids = state.shared.drops.map((d) => d.id);
    if (seenDrops.current === null) {
      seenDrops.current = new Set(ids);
      return;
    }
    const fresh = state.shared.drops.find((d) => !seenDrops.current!.has(d.id) && d.hostId !== me && d.start > Date.now());
    ids.forEach((i) => seenDrops.current!.add(i));
    if (fresh && priv.settings.notifications) setBanner(fresh.id);
  }, [state.shared.drops, me, priv.settings.notifications]);

  // ---- derived data ----
  const people = useMemo(() => {
    const map = new Map<string, Person>();
    PEOPLE.forEach((p) => map.set(p.id, p));
    state.shared.users.forEach((u) => map.set(u.id, u));
    Object.values(state.accounts).forEach((a) => map.set(a.id, { id: a.id, name: `${a.firstName} ${a.lastName}`.trim(), year: a.year, major: a.major, verified: true, color: a.color, pfp: a.pfp, bio: a.bio, pronouns: a.pronouns, housing: a.housing, interests: a.interests, lookingFor: a.goals, photos: a.photos }));
    return map;
  }, [state.shared.users, state.accounts]);
  const personById = useCallback((id: string) => people.get(id), [people]);

  const drops = useMemo(() => {
    const custom = state.shared.drops.filter((d) => d && d.id);
    return [...custom, ...SEED_DROPS].filter((d) => !priv.blocked.includes(d.hostId));
  }, [state.shared.drops, priv.blocked]);

  const membersOf = useCallback((d: Drop) => Array.from(new Set([...d.memberIds, ...(state.shared.joins[d.id] ?? [])])).filter((x) => x !== d.hostId), [state.shared.joins]);
  const isJoined = useCallback((id: string) => !!me && ((state.shared.joins[id] ?? []).includes(me) || drops.find((d) => d.id === id)?.hostId === me), [state.shared.joins, me, drops]);
  const spotsLeft = useCallback((d: Drop) => Math.max(0, d.capacity - 1 - membersOf(d).length), [membersOf]);

  const posts = useMemo<ForumPost[]>(
    () =>
      [...state.shared.posts, ...SEED_POSTS]
        .filter((p) => !priv.blocked.includes(p.authorId))
        .map((p) => ({ ...p, replies: [...(p.replies ?? []), ...(state.shared.replies[p.id] ?? [])].filter((r) => !priv.blocked.includes(r.authorId)) }))
        .sort((a, b) => b.at - a.at),
    [state.shared.posts, state.shared.replies, priv.blocked],
  );

  const dukeCtx = useCallback(
    (): DukeCtx => ({
      firstName: account?.firstName ?? 'friend',
      year: account?.year ?? '',
      major: account?.major,
      interests: account?.interests ?? [],
      vibes: account?.vibes ?? [],
      classes: account?.classes ?? [],
      drops,
      joinedIds: drops.filter((d) => isJoined(d.id)).map((d) => d.id),
      spotsLeft,
      streak: computeStreak(priv.checkins),
      now: Date.now(),
    }),
    [account, drops, isJoined, spotsLeft, priv.checkins],
  );

  // ---- actions ----
  const userRecord = (a: Account) => ({ id: a.id, name: `${a.firstName} ${a.lastName}`.trim(), year: a.year, major: a.major, bio: a.bio, color: a.color, pfp: a.pfp });

  const actions = {
    createAccount: (a: Omit<Account, 'id' | 'color' | 'createdAt' | 'photos'>) => {
      const id = uid('u');
      const acc: Account = { ...a, id, photos: [], color: COLORS[Math.floor(Math.random() * COLORS.length)], createdAt: Date.now() };
      setState((s) => ({ ...s, accounts: { ...s.accounts, [id]: acc }, privates: { ...s.privates, [id]: newPrivate() }, currentId: id }));
      setShared((sh) => ({ users: [...sh.users.filter((u) => u.id !== id), { ...userRecord(acc), verified: true } as Person] }));
      return id;
    },
    updateAccount: (patch: Partial<Account>) => {
      if (!account) return;
      const next = { ...account, ...patch };
      setState((s) => ({ ...s, accounts: { ...s.accounts, [next.id]: next } }));
    },
    switchAccount: (id: string | null) => setState((s) => ({ ...s, currentId: id })),
    removeAccount: (id: string) =>
      setState((s) => {
        const accounts = { ...s.accounts };
        delete accounts[id];
        return { ...s, accounts, currentId: s.currentId === id ? null : s.currentId };
      }),
    resetDevice: () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
      setState({ accounts: {}, privates: {}, currentId: null, shared: emptyShared() });
    },
    updateSettings: (u: Partial<Settings>) => setPriv((p) => ({ settings: { ...p.settings, ...u } })),

    join: (dropId: string) => {
      setShared((sh) => ({ joins: { ...sh.joins, [dropId]: Array.from(new Set([...(sh.joins[dropId] ?? []), me])) } }));
    },
    leave: (dropId: string) => {
      setShared((sh) => ({ joins: { ...sh.joins, [dropId]: (sh.joins[dropId] ?? []).filter((x) => x !== me) } }));
    },
    addDrop: (d: Drop) => {
      setShared((sh) => ({ drops: [d, ...sh.drops], joins: { ...sh.joins, [d.id]: [me] } }));
      seenDrops.current?.add(d.id);
    },
    sendChat: (dropId: string, text: string) => {
      const m: ChatMessage = { id: uid('m'), authorId: me, text, at: Date.now() };
      setShared((sh) => ({ chats: { ...sh.chats, [dropId]: [...(sh.chats[dropId] ?? []), m] } }));
    },
    addPhoto: (dropId: string, photo: string) => {
      setShared((sh) => ({ photos: { ...sh.photos, [dropId]: [{ authorId: me, photo, at: Date.now() }, ...(sh.photos[dropId] ?? [])].slice(0, 12) } }));
      if (account) setState((s) => ({ ...s, accounts: { ...s.accounts, [account.id]: { ...account, photos: [photo, ...account.photos].slice(0, 24) } } }));
    },
    addPost: (p: { title: string; body: string; tags: string[] }) => {
      const post: ForumPost = { id: uid('f'), authorId: me, at: Date.now(), replies: [], ...p };
      setShared((sh) => ({ posts: [post, ...sh.posts] }));
      return post.id;
    },
    addReply: (postId: string, text: string) => {
      setShared((sh) => ({ replies: { ...sh.replies, [postId]: [...(sh.replies[postId] ?? []), { id: uid('r'), authorId: me, text, at: Date.now() }] } }));
    },

    // Take-downs. Each one only removes things the signed-in student posted.
    deletePost: (postId: string) => {
      setShared((sh) => {
        if (!sh.posts.some((p) => p.id === postId && p.authorId === me)) return {};
        const replies = { ...sh.replies };
        delete replies[postId];
        return { posts: sh.posts.filter((p) => p.id !== postId), replies };
      });
    },
    deleteReply: (postId: string, replyId: string) => {
      setShared((sh) => ({ replies: { ...sh.replies, [postId]: (sh.replies[postId] ?? []).filter((r) => !(r.id === replyId && r.authorId === me)) } }));
    },
    deleteChat: (dropId: string, msgId: string) => {
      setShared((sh) => ({ chats: { ...sh.chats, [dropId]: (sh.chats[dropId] ?? []).filter((m) => !(m.id === msgId && m.authorId === me)) } }));
    },
    deleteDrop: (dropId: string) => {
      setShared((sh) => {
        if (!sh.drops.some((d) => d.id === dropId && d.hostId === me)) return {};
        const without = <T,>(rec: Record<string, T>) => {
          const copy = { ...rec };
          delete copy[dropId];
          return copy;
        };
        return { drops: sh.drops.filter((d) => d.id !== dropId), joins: without(sh.joins), chats: without(sh.chats), photos: without(sh.photos) };
      });
    },

    completeCheckin: (dropId: string, photo?: string) => {
      setPriv((p) => ({ checkedIn: [...p.checkedIn, dropId] }));
      if (photo) actions.addPhoto(dropId, photo);
    },
    flagDrop: (id: string) => setPriv((p) => ({ flagged: [...p.flagged, id] })),
    block: (pid: string) => setPriv((p) => ({ blocked: Array.from(new Set([...p.blocked, pid])) })),
    unblock: (pid: string) => setPriv((p) => ({ blocked: p.blocked.filter((x) => x !== pid) })),
    addReport: (r: Omit<Report, 'id' | 'at'>) => setPriv((p) => ({ reports: [{ ...r, id: uid('rep'), at: Date.now() }, ...p.reports] })),
    finishHostOnboarding: () => setPriv((p) => ({ host: { ...p.host, onboarded: true } })),
    setHostReports: (n: number) => setPriv((p) => ({ host: { ...p.host, reportCount: n } })),
    setUpdatePhoto: (dropId: string, photo: string) => {
      setPriv((p) => ({ updatePhotos: { ...p.updatePhotos, [dropId]: photo } }));
      setShared((sh) => ({ photos: { ...sh.photos, [dropId]: [{ authorId: me, photo, at: Date.now() }, ...(sh.photos[dropId] ?? [])].slice(0, 12) } }));
    },

    // ---- Duke ----
    dismissPopup: () => setPriv(() => ({ popupDay: dayKey() })),
    /** Demo helper: forget today's check-in so the morning pop-up shows again. */
    replayCheckin: () =>
      setPriv((p) => {
        const checkins = { ...p.checkins };
        delete checkins[dayKey()];
        return { checkins, popupDay: undefined, duke: { messages: p.duke.messages, flow: null } };
      }),
    startCheckin: () => {
      const ctx = dukeCtx();
      setPriv((p) => {
        if (p.duke.flow?.day === dayKey() && p.duke.flow.step !== 'done') return { popupDay: dayKey() };
        return { popupDay: dayKey(), duke: { messages: [...p.duke.messages, ...openingMessages(ctx)].slice(-120), flow: { day: dayKey(), step: 'mood', answers: {} } } };
      });
    },
    answerDuke: (text: string, value?: string) => {
      const ctx = dukeCtx();
      setPriv((p) => {
        const mine: DukeMessage = { id: uid('me'), from: 'me', text, at: Date.now() };
        const flow = p.duke.flow;
        const extra: Partial<PrivateData> = {};
        let reply: DukeMessage[];
        let nextFlow = flow;
        if (flow && flow.day === dayKey() && flow.step !== 'done') {
          const r = advance(ctx, flow, value ?? text);
          reply = r.messages;
          nextFlow = r.flow;
          if (r.mood !== undefined) extra.checkins = { ...p.checkins, [dayKey()]: r.mood };
        } else {
          reply = respond(ctx, text);
        }
        return { ...extra, duke: { messages: [...p.duke.messages, mine, ...reply].slice(-120), flow: nextFlow } };
      });
    },
    showBanner: (id: string) => setBanner(id),
    hideBanner: () => setBanner(null),
    /** Auto-show the Cook Out banner once per session, 20 s after the feed opens. */
    scheduleBanner: (dropId: string) => {
      if (dropTimerUsed.current) return () => {};
      const t = window.setTimeout(() => {
        dropTimerUsed.current = true;
        setBanner(dropId);
      }, 20_000);
      return () => window.clearTimeout(t);
    },
    refresh,
  };

  return { state, account, priv, me, banner, drops, posts, personById, membersOf, isJoined, spotsLeft, ...actions };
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
