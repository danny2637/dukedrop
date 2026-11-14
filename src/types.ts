export type Vibe = 'Going out' | 'Relaxing' | 'Studying';

export interface Place {
  name: string;
  address?: string;
  lat: number;
  lng: number;
}

/** Any person shown in the app: seeded demo people and real signed-up accounts. */
export interface Person {
  id: string;
  name: string;
  year: string;
  major: string;
  verified?: boolean;
  color: string;
  pfp?: string; // small data URL
  bio?: string;
  pronouns?: string;
  housing?: string;
  interests?: string[];
  lookingFor?: string[];
  photos?: string[];
}

export interface Drop {
  id: string;
  title: string;
  description: string;
  category: string;
  hostId: string;
  coHostIds: string[];
  place: Place;
  start: number; // epoch ms
  durationMin: number;
  capacity: number;
  memberIds: string[]; // seeded demo members (real users join via the shared store)
  vibe: Vibe;
  tags: string[];
  image?: string;
  createdAt?: number;
}

export interface ChatMessage {
  id: string;
  authorId: string;
  text: string;
  at: number;
}

export interface ForumReply {
  id: string;
  authorId: string;
  text: string;
  at: number;
}

export interface ForumPost {
  id: string;
  authorId: string;
  title: string;
  body: string;
  tags: string[];
  at: number;
  replies: ForumReply[];
}

/** A class the student typed in themselves. Only code, days and times are required. */
export interface ClassMeeting {
  code: string; // "ASL 101"
  days: number[]; // 0 Sun .. 6 Sat
  start: string; // "14:00" (24h)
  end: string;
  professor?: string;
  // Older demo accounts may still have these from the old mock schedule.
  title?: string;
  building?: string;
  room?: string;
}

export interface Report {
  id: string;
  target: string;
  reason: string;
  details: string;
  at: number;
}

export interface DukeMessage {
  id: string;
  from: 'duke' | 'me';
  text: string;
  at: number;
  quick?: string[];
  widget?: 'mood' | 'counseling' | 'emergency';
  dropIds?: string[];
}
