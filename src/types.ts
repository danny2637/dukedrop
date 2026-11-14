export type Level = 'Chill' | 'Social' | 'Bold';
export type QuestKind = 'Open' | 'Crew';

export interface Person {
  id: string;
  name: string;
  year: string;
  major: string;
  verified?: boolean;
  color: string; // avatar background
  emoji?: string;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  emoji: string; // used by the generated cover art
  art: [string, string]; // cover gradient
  image?: string; // optional uploaded data URL (host-created quests)
  hostId: string;
  location: string;
  address?: string;
  start: number; // epoch ms
  durationMin: number;
  capacity: number;
  memberIds: string[]; // excluding the current user
  level: Level;
  kind: QuestKind;
  tags: string[];
  official?: boolean;
  custom?: boolean;
}

export interface ChatMessage {
  id: string;
  authorId: string; // 'me' for the current user
  text: string;
  at: number;
}

export interface Stamp {
  id: string;
  questId: string;
  title: string;
  emoji: string;
  art: [string, string];
  photo?: string; // data URL
  tags: string[];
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
  upvotes: number;
  at: number;
  replies: ForumReply[];
}

export interface Suggestion {
  id: string;
  idea: string;
  when: string;
  at: number;
}

export interface Report {
  id: string;
  target: string;
  reason: string;
  details: string;
  at: number;
}
