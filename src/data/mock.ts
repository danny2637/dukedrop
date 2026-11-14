/**
 * ALL DEMO DATA LIVES HERE.
 * Quest start times are computed relative to "now" every time the app loads,
 * so countdowns always look live during a demo.
 */
import type { ForumPost, Person, Quest, Stamp } from '../types';
import { HOUR, MIN, DAY, tonightAt, weekendAt, todayAt } from '../lib/time';

const NOW = Date.now();

// ---------- The mock logged-in student (set by "Log in with JMU") ----------
// Fictional placeholder student. Not a real person.
export const MOCK_STUDENT = {
  firstName: 'John',
  year: 'Sophomore',
  major: 'Undeclared',
};

export const YEARS = ['First-year', 'Sophomore', 'Junior', 'Senior', 'Grad student'];

export const INTEREST_TAGS = [
  'food',
  'outdoors',
  'sports',
  'study',
  'music',
  'art',
  'games',
  'meet-people',
  'harrisonburg',
  'campus-resource',
  'fitness',
  'thrifting',
];

export const TAG_LABEL: Record<string, string> = {
  food: '🍔 Food',
  outdoors: '🌲 Outdoors',
  sports: '🏀 Sports',
  study: '📚 Study',
  music: '🎸 Music',
  art: '🎨 Art',
  games: '🎲 Games',
  'meet-people': '👋 Meet people',
  harrisonburg: '🏙️ Harrisonburg',
  'campus-resource': '🏛️ Campus resources',
  fitness: '💪 Fitness',
  thrifting: '🧥 Thrifting',
};

// ---------- People (all fictional placeholder names) ----------
export const PEOPLE: Person[] = [
  { id: 'p1', name: 'Jane Doe', year: 'Junior', major: 'Nursing', verified: true, color: '#E8B4C8' },
  { id: 'p2', name: 'Alex Smith', year: 'Senior', major: 'Kinesiology', verified: true, color: '#B8D4E8' },
  { id: 'p3', name: 'Sam Lee', year: 'Sophomore', major: 'Computer Science', color: '#C9B8E8' },
  { id: 'p4', name: 'Chris Brown', year: 'First-year', major: 'Music Industry', color: '#E8D4A8' },
  { id: 'p5', name: 'Taylor Jones', year: 'Junior', major: 'Geology', verified: true, color: '#B8E8C4' },
  { id: 'p6', name: 'Jordan Miller', year: 'Sophomore', major: 'Studio Art', color: '#F2C6A8' },
  { id: 'p7', name: 'Casey Davis', year: 'Senior', major: 'Finance', color: '#A8C8E8' },
  { id: 'p8', name: 'Riley Wilson', year: 'First-year', major: 'Biology', color: '#E8C8E0' },
  { id: 'p9', name: 'Morgan Clark', year: 'Junior', major: 'SMAD', verified: true, color: '#D4E8A8' },
  { id: 'p10', name: 'Jamie Lewis', year: 'Grad student', major: 'Counseling', color: '#E0D0F0' },
  { id: 'jmu', name: 'JMU Student Life', year: 'Official', major: 'Office of Student Life', verified: true, color: '#450084', emoji: '🐾' },
  { id: 'lc', name: 'Learning Centers', year: 'Official', major: 'JMU Learning Centers', verified: true, color: '#CBB677', emoji: '📚' },
];

export const personById = (id: string) => PEOPLE.find((p) => p.id === id);

// ---------- Quests ----------
// The first quest (q-cookout) is also used by the "quest drop" notification banner.
export const DROP_QUEST_ID = 'q-cookout';

export const SEED_QUESTS: Quest[] = [
  {
    id: 'q-cookout',
    title: 'Cookout run',
    description: 'Late-night Cookout tray run. Meet us inside Cookout on Port Republic Rd (walkable from campus, or take the bus). Bring cash or card; milkshake debates encouraged.',
    emoji: '🍔',
    art: ['#F6C38B', '#E07A5F'],
    hostId: 'p9',
    location: 'Cookout, Port Republic Rd',
    address: 'Cookout, 1015 Port Republic Rd',
    start: NOW + 40 * MIN,
    durationMin: 60,
    capacity: 6,
    memberIds: ['p3', 'p4', 'p7'],
    level: 'Social',
    kind: 'Open',
    tags: ['food', 'harrisonburg', 'meet-people'],
  },
  {
    id: 'q-hoops',
    title: 'Pickup basketball at UREC',
    description: 'Casual 4v4, all skill levels. We rotate teams so nobody sits out long. Court 3.',
    emoji: '🏀',
    art: ['#F4A261', '#8E5BAA'],
    hostId: 'p2',
    location: 'UREC Court 3',
    start: NOW + 22 * MIN,
    durationMin: 90,
    capacity: 10,
    memberIds: ['p5', 'p7', 'p9', 'p1', 'p4'],
    level: 'Social',
    kind: 'Open',
    tags: ['sports', 'fitness'],
  },
  {
    id: 'q-snack',
    title: 'Tutoring center snack hour',
    description: 'Free snacks + drop-in tutors for writing, math, and science. Come for the pretzels, stay for the help. No appointment needed.',
    emoji: '🥨',
    art: ['#E9D8A6', '#9B7BB8'],
    hostId: 'lc',
    location: 'Student Success Center, 3rd floor',
    start: NOW + 48 * MIN,
    durationMin: 60,
    capacity: 25,
    memberIds: ['p3', 'p8', 'p10'],
    level: 'Chill',
    kind: 'Open',
    tags: ['study', 'campus-resource', 'food'],
    official: true,
  },
  {
    id: 'q-stars',
    title: 'Stargazing on the Quad',
    description: 'Blankets, a borrowed telescope, and a star map app. We will be by the Wilson Hall steps. Totally low-key.',
    emoji: '🌙',
    art: ['#3D3B6E', '#9E86C8'],
    hostId: 'p5',
    location: 'The Quad, Wilson Hall steps',
    start: tonightAt(21, 30, 150, NOW),
    durationMin: 75,
    capacity: 8,
    memberIds: ['p6', 'p8'],
    level: 'Chill',
    kind: 'Open',
    tags: ['outdoors', 'meet-people'],
  },
  {
    id: 'q-openmic',
    title: 'Open mic night at TDU',
    description: 'Taylor Down Under open mic. Sign up to play or just come listen. Sitting together near the front.',
    emoji: '🎤',
    art: ['#C77DFF', '#3C096C'],
    hostId: 'p4',
    location: 'Taylor Down Under',
    start: tonightAt(20, 0, 110, NOW),
    durationMin: 120,
    capacity: 6,
    memberIds: ['p6', 'p1'],
    level: 'Bold',
    kind: 'Open',
    tags: ['music', 'art'],
  },
  {
    id: 'q-gamenight',
    title: 'Madison Union game night',
    description: 'Official JMU board game night. Catan, Codenames, Uno, snacks. Hosted by Student Life; staff on site.',
    emoji: '🎲',
    art: ['#450084', '#CBB677'],
    hostId: 'jmu',
    location: 'Madison Union Ballroom',
    start: tonightAt(19, 0, 80, NOW),
    durationMin: 150,
    capacity: 60,
    memberIds: ['p1', 'p2', 'p3', 'p8', 'p9', 'p10'],
    level: 'Chill',
    kind: 'Open',
    tags: ['games', 'meet-people'],
    official: true,
  },
  {
    id: 'q-lunch',
    title: 'Lunch outside your major',
    description: 'Sit with people from totally different majors at D-Hall. Conversation cards provided if things get quiet.',
    emoji: '🥗',
    art: ['#A7C957', '#6A994E'],
    hostId: 'p1',
    location: 'D-Hall, upstairs',
    start: todayAt(12, 15, NOW + DAY),
    durationMin: 60,
    capacity: 6,
    memberIds: ['p7', 'p3'],
    level: 'Chill',
    kind: 'Open',
    tags: ['food', 'meet-people'],
  },
  {
    id: 'q-market',
    title: 'Farmers market trip',
    description: 'Walk downtown to the Harrisonburg Farmers Market. Apple cider donuts are the main objective.',
    emoji: '🍎',
    art: ['#F2CC8F', '#81B29A'],
    hostId: 'p6',
    location: 'Meet at the Bluestone steps',
    address: 'Turner Pavilion, 228 S Liberty St',
    start: weekendAt(6, 9, 30, NOW),
    durationMin: 120,
    capacity: 6,
    memberIds: ['p8', 'p10'],
    level: 'Chill',
    kind: 'Open',
    tags: ['food', 'harrisonburg', 'outdoors'],
  },
  {
    id: 'q-reddish',
    title: 'Sunset hike at Reddish Knob',
    description: 'Drive up to Reddish Knob for golden hour. 360° views, short walk from the parking area. Bring a layer; it gets windy.',
    emoji: '🌄',
    art: ['#F28482', '#6D597A'],
    hostId: 'p5',
    location: 'Leaving from Lot D3',
    address: 'Reddish Knob, George Washington NF',
    start: weekendAt(6, 16, 45, NOW),
    durationMin: 210,
    capacity: 5,
    memberIds: ['p2', 'p9'],
    level: 'Bold',
    kind: 'Open',
    tags: ['outdoors', 'harrisonburg'],
  },
  {
    id: 'q-arbo',
    title: 'Arboretum slow walk',
    description: 'Quiet loop around the Edith J. Carrier Arboretum. Phones in pockets, coffee in hand.',
    emoji: '🌿',
    art: ['#B5E48C', '#52796F'],
    hostId: 'p10',
    location: 'Arboretum main entrance',
    start: weekendAt(0, 10, 0, NOW),
    durationMin: 60,
    capacity: 6,
    memberIds: ['p8'],
    level: 'Chill',
    kind: 'Open',
    tags: ['outdoors', 'campus-resource'],
  },
  {
    id: 'q-thrift',
    title: 'Thrift run downtown',
    description: 'Hitting a couple of downtown thrift spots. $15 challenge: best fit wins bragging rights.',
    emoji: '🧥',
    art: ['#FFAFCC', '#A2D2FF'],
    hostId: 'p6',
    location: 'Court Square',
    start: weekendAt(0, 14, 0, NOW),
    durationMin: 120,
    capacity: 5,
    memberIds: ['p1', 'p4'],
    level: 'Social',
    kind: 'Crew',
    tags: ['thrifting', 'harrisonburg'],
  },
  {
    id: 'q-climb',
    title: 'Climbing wall intro',
    description: 'First-timer session at the UREC climbing wall. Staff will show you the ropes (literally). Shoes provided.',
    emoji: '🧗',
    art: ['#90E0EF', '#0077B6'],
    hostId: 'p2',
    location: 'UREC climbing wall',
    start: NOW + 55 * MIN,
    durationMin: 60,
    capacity: 4,
    memberIds: ['p3', 'p5', 'p8', 'p9'],
    level: 'Bold',
    kind: 'Open',
    tags: ['fitness', 'sports'],
  },
  {
    id: 'q-study',
    title: 'Rose Library focus sprint',
    description: 'Pomodoro study session: 25 on, 5 off. Third floor quiet zone. Leave when you want.',
    emoji: '📚',
    art: ['#CDB4DB', '#7B6D8D'],
    hostId: 'p3',
    location: 'Rose Library, 3rd floor',
    start: tonightAt(19, 30, 95, NOW),
    durationMin: 120,
    capacity: 8,
    memberIds: ['p7'],
    level: 'Chill',
    kind: 'Open',
    tags: ['study'],
  },
];

// ---------- Mock group-chat messages ----------
export const SEED_MESSAGES: Record<string, { authorId: string; text: string; minsAgo: number }[]> = {
  _default: [
    { authorId: 'host', text: 'Hey all! Excited for this. I will be wearing a purple JMU hoodie.', minsAgo: 90 },
    { authorId: 'm0', text: 'Same! First time doing one of these 😅', minsAgo: 55 },
    { authorId: 'm1', text: 'Ha, me too. See you there!', minsAgo: 20 },
  ],
  'q-cookout': [
    { authorId: 'host', text: 'Meeting inside Cookout at the posted time. I’ll grab a big table.', minsAgo: 30 },
    { authorId: 'm0', text: 'Chocolate cheesecake shake or nothing.', minsAgo: 18 },
    { authorId: 'm1', text: 'Walking over with a friend, see you there!', minsAgo: 6 },
  ],
};

// ---------- Preloaded passport stamps ----------
export const SEED_STAMPS: Stamp[] = [
  { id: 's1', questId: 'past-1', title: 'Bagel brunch at Mr. J’s', emoji: '🥯', art: ['#F6BD60', '#F28482'], tags: ['food', 'harrisonburg'], at: NOW - 9 * DAY },
  { id: 's2', questId: 'past-2', title: 'Lunch outside your major', emoji: '🥗', art: ['#A7C957', '#6A994E'], tags: ['food', 'meet-people'], at: NOW - 5 * DAY },
  { id: 's3', questId: 'past-3', title: 'Frisbee on the Quad', emoji: '🥏', art: ['#90E0EF', '#8E5BAA'], tags: ['sports', 'outdoors'], at: NOW - 2 * DAY },
];

/** People you've met on past quests (Crew page). */
export const MET_PEOPLE: { personId: string; questTitle: string }[] = [
  { personId: 'p1', questTitle: 'Lunch outside your major' },
  { personId: 'p3', questTitle: 'Lunch outside your major' },
  { personId: 'p6', questTitle: 'Bagel brunch at Mr. J’s' },
  { personId: 'p9', questTitle: 'Frisbee on the Quad' },
  { personId: 'p4', questTitle: 'Frisbee on the Quad' },
  { personId: 'p8', questTitle: 'Bagel brunch at Mr. J’s' },
];

export const PASSPORT_REWARD = { goal: 6, label: 'Free JMU Bookstore sticker pack' };

// ---------- Forum ----------
export const SEED_POSTS: ForumPost[] = [
  {
    id: 'f1',
    authorId: 'p8',
    title: 'Where do people actually study late at night?',
    body: 'Rose closes earlier than I expected on weekends. Any good spots that stay open late and aren’t dead silent?',
    tags: ['study', 'firstyear'],
    upvotes: 24,
    at: NOW - 3 * HOUR,
    replies: [
      { id: 'r1', authorId: 'p3', text: 'ISAT/CS building lobby is open late and has outlets everywhere.', at: NOW - 2 * HOUR },
      { id: 'r2', authorId: 'p7', text: 'Madison Union has tables until close. Lots of people around.', at: NOW - 80 * MIN },
    ],
  },
  {
    id: 'f2',
    authorId: 'p4',
    title: 'Is the Bluestone shuttle worth it to get downtown?',
    body: 'Trying to get to the farmers market without a car. Which bus line should I take?',
    tags: ['harrisonburg', 'transport'],
    upvotes: 15,
    at: NOW - 7 * HOUR,
    replies: [{ id: 'r3', authorId: 'p6', text: 'HDPT buses are free with your JAC card. Check the Transit app for times.', at: NOW - 6 * HOUR }],
  },
  {
    id: 'f3',
    authorId: 'p3',
    title: 'Anyone else feel weird eating alone at D-Hall?',
    body: 'Honest question. I always end up grabbing takeout. How did you all find people to sit with?',
    tags: ['meetpeople', 'food'],
    upvotes: 41,
    at: NOW - 1 * DAY,
    replies: [
      { id: 'r4', authorId: 'p1', text: 'Totally normal! The "Lunch outside your major" quest is literally made for this.', at: NOW - 20 * HOUR },
      { id: 'r5', authorId: 'p10', text: 'Lots of people eat solo, but if you want company, join a club table night.', at: NOW - 18 * HOUR },
      { id: 'r6', authorId: 'p9', text: 'I sit with whoever is at the big window table. Come say hi.', at: NOW - 12 * HOUR },
    ],
  },
  {
    id: 'f4',
    authorId: 'p2',
    title: 'Best hikes within 30 min of campus?',
    body: 'Got a car now. Looking for beginner-friendly trails. Reddish Knob is on my list.',
    tags: ['outdoors', 'harrisonburg'],
    upvotes: 19,
    at: NOW - 2 * DAY,
    replies: [{ id: 'r7', authorId: 'p5', text: 'Hone Quarry and Massanutten Storybook Trail are both easy and pretty.', at: NOW - 40 * HOUR }],
  },
  {
    id: 'f5',
    authorId: 'p6',
    title: 'How do I book a counseling appointment?',
    body: 'Not urgent, just want to talk to someone about stress this semester. Is it free?',
    tags: ['wellness', 'campusresources'],
    upvotes: 33,
    at: NOW - 3 * DAY,
    replies: [{ id: 'r8', authorId: 'p10', text: 'Yes, the Counseling Center is free for students. You can call or walk in to start. The Emergency tab here has the number.', at: NOW - 70 * HOUR }],
  },
];

// ---------- Emergency ----------
// Sources: jmu.edu/police (emergency + non-emergency) and jmu.edu/counselingctr/emergency-assistance.shtml
export const EMERGENCY_CONTACTS = [
  { id: 'police', label: 'JMU Police', sub: 'Emergency line, 24/7 · non-emergency 540-568-6913', phone: '540-568-6911', icon: '🚓' },
  { id: 'ems', label: 'Fire / EMS', sub: 'Fire, medical, or rescue', phone: '911', icon: '🚑' },
  { id: 'counseling', label: 'JMU Counseling Center', sub: 'After hours, press 1 for the crisis line', phone: '540-568-6552', icon: '💜' },
  { id: 'lifeline', label: '988 Lifeline', sub: 'Call or text, 24/7', phone: '988', icon: '🤝' },
];

export const NEARBY_SERVICES = [
  { name: 'University Health Center', kind: 'Health', distance: '0.3 mi', walk: '6 min walk' },
  { name: 'JMU Counseling Center', kind: 'Counseling', distance: '0.4 mi', walk: '8 min walk' },
  { name: 'JMU Police Department', kind: 'Police', distance: '0.6 mi', walk: '12 min walk' },
  { name: 'Sentara RMH Medical Center', kind: 'Hospital (ER)', distance: '4.1 mi', walk: '10 min drive' },
];

export const HOST_RULES = [
  'Meet in public places, especially for the first meetup.',
  'Post accurate details. The quest must match what you describe.',
  'No alcohol, drugs, or anything that pressures people.',
  'Upload an update photo within 30 minutes of the start time.',
  'Anyone can leave a quest at any time, no questions asked.',
];
