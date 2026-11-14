/**
 * ALL DEMO DATA LIVES HERE. Every person below is fictional.
 * Drop start times are computed relative to "now" each time the app loads,
 * so countdowns always look live during a demo.
 */
import type { ClassMeeting, Drop, ForumPost, Person, Place } from '../types';
import { HOUR, MIN, DAY, tonightAt, weekendAt, todayAt } from '../lib/time';

const NOW = Date.now();

export const YEARS = ['First-year', 'Sophomore', 'Junior', 'Senior', 'Grad student'];

// Undergraduate majors from jmu.edu/academics/programs.shtml (Nov 2026).
export const MAJORS = [
  'Undeclared',
  'Accounting',
  'Anthropology',
  'Architectural Design',
  'Art',
  'Art History',
  'Biology',
  'Biophysical Chemistry',
  'Biotechnology',
  'Business Management',
  'Chemistry',
  'Communication Sciences and Disorders',
  'Communication Studies',
  'Computer Information Systems',
  'Computer Science',
  'Dance',
  'Dietetics',
  'Economics',
  'Elementary Education',
  'Engineering',
  'English',
  'Environmental Earth Science',
  'Finance',
  'Geography',
  'Geology',
  'Global Religions and Cultures',
  'Graphic Design',
  'Health Sciences',
  'Health Services Administration',
  'History',
  'Hospitality Management',
  'Inclusive Early Childhood Education',
  'Individualized Study',
  'Industrial Design',
  'Information Technology',
  'Integrated Science and Technology',
  'Intelligence Analysis',
  'International Affairs',
  'International Business',
  'Justice Studies',
  'Kinesiology',
  'Marketing',
  'Mathematics',
  'Media Arts and Design',
  'Middle Grades Education',
  'Modern Foreign Languages',
  'Music',
  'Musical Theatre',
  'Nursing',
  'Philosophy',
  'Physics',
  'Political Science',
  'Psychology',
  'Public Administration',
  'Quantitative Finance',
  'Secondary Education',
  'Social Work',
  'Sociology',
  'Special Education',
  'Sport and Recreation Management',
  'Statistics',
  'Theatre',
  'Writing, Rhetoric and Technical Communication',
];

export const HOUSING = ['On campus', 'Off campus', 'I live in town'];

/** Maps housing answers saved before the options were simplified. */
export function housingLabel(h: string) {
  if (HOUSING.includes(h)) return h;
  if (/off campus/i.test(h)) return 'Off campus';
  if (/commut|town/i.test(h)) return 'I live in town';
  return h ? 'On campus' : '';
}

// ---------- Tags (shared by drops, interests and the forum) ----------
export const TAG_GROUPS: { label: string; tags: string[] }[] = [
  { label: 'Food and hangouts', tags: ['foodrun', 'coffee', 'latenight', 'cooking', 'baking', 'meetpeople', 'movienight', 'anime'] },
  { label: 'Study', tags: ['studygroup', 'finals', 'quietstudy', 'exams', 'career', 'research'] },
  { label: 'Active', tags: ['gym', 'pickup', 'intramurals', 'yoga', 'running', 'climbing', 'hiking', 'dance'] },
  { label: 'Out and about', tags: ['downtown', 'thrifting', 'farmersmarket', 'sunset', 'roadtrip', 'outdoors', 'concerts'] },
  { label: 'Music', tags: ['livemusic', 'openmic', 'karaoke', 'indie', 'hiphop', 'rnb', 'pop', 'rock', 'country', 'edm', 'jazz', 'kpop', 'latin', 'metal', 'punk', 'classical', 'vinyl'] },
  { label: 'Games', tags: ['boardgames', 'gaming', 'fps', 'rpg', 'cozygames', 'fighting', 'strategy', 'sportsgames', 'battleroyale', 'mmo', 'indiegames', 'retrogames', 'nintendo', 'mobilegames', 'dnd', 'cardgames'] },
  { label: 'Art and making', tags: ['art', 'photography', 'film', 'writing', 'crafts', 'fashion'] },
  { label: 'Sports to watch', tags: ['gameday', 'dukesfootball', 'dukesbasketball', 'nfl', 'nba', 'soccer'] },
  { label: 'Community', tags: ['firstyear', 'transfer', 'commuter', 'international', 'volunteering', 'faith', 'culture', 'clubs', 'wellness', 'petlovers'] },
];
export const ALL_TAGS = TAG_GROUPS.flatMap((g) => g.tags);

/** Turns typed text into a hashtag: lowercase letters and numbers only. */
export const cleanTag = (t: string) => t.toLowerCase().replace(/^#+/, '').replace(/[^a-z0-9]/g, '').slice(0, 24);

export const GOALS = [
  'Close friends',
  'Study partners',
  'Workout buddies',
  'Someone to eat with',
  'Concert and show buddies',
  'A gaming squad',
  'A going-out group',
  'People in my major',
  'Creative collaborators',
  'Explore Harrisonburg',
  'Clubs and orgs',
  'Faith community',
  'Future roommates',
  'Just stuff to do',
];

export const CATEGORIES = ['Food', 'Study', 'Sports', 'Fitness', 'Outdoors', 'Music', 'Games', 'Arts', 'Explore', 'Wellness'];

export const CATEGORY_STYLE: Record<string, { from: string; to: string; icon: string }> = {
  Food: { from: '#F6C38B', to: '#D9826A', icon: 'food' },
  Study: { from: '#CDB4DB', to: '#7B6D8D', icon: 'book' },
  Sports: { from: '#F4A261', to: '#8E5BAA', icon: 'ball' },
  Fitness: { from: '#90E0EF', to: '#3A7CA5', icon: 'dumbbell' },
  Outdoors: { from: '#B5E48C', to: '#52796F', icon: 'tree' },
  Music: { from: '#C77DFF', to: '#4B2A7B', icon: 'music' },
  Games: { from: '#8E7CC3', to: '#3E3462', icon: 'dice' },
  Arts: { from: '#FFAFCC', to: '#B07BAC', icon: 'brush' },
  Explore: { from: '#F2CC8F', to: '#81B29A', icon: 'map' },
  Wellness: { from: '#E0D0F0', to: '#8F78AE', icon: 'leaf' },
};

// ---------- Real places around JMU and Harrisonburg (coordinates from OpenStreetMap) ----------
export const PLACES: Place[] = [
  { name: 'The Quad (Wilson Hall steps)', address: 'The Quad, James Madison University, Harrisonburg, VA', lat: 38.43885, lng: -78.87433 },
  { name: 'Madison Union', address: 'Madison Union, Bluestone Dr, Harrisonburg, VA', lat: 38.43786, lng: -78.87047 },
  { name: 'Taylor Down Under (Taylor Hall)', address: 'Taylor Hall, E Grace St, Harrisonburg, VA', lat: 38.43793, lng: -78.87014 },
  { name: 'Carrier Library', address: 'Carrier Library, Madison Dr, Harrisonburg, VA', lat: 38.43879, lng: -78.87204 },
  { name: 'Rose Library', address: 'Rose Library, 1251 Carrier Dr, Harrisonburg, VA', lat: 38.43399, lng: -78.85816 },
  { name: 'UREC', address: 'UREC, Driver Dr, Harrisonburg, VA', lat: 38.43328, lng: -78.86727 },
  { name: 'D-Hall', address: 'D-Hall, The Commons, Harrisonburg, VA', lat: 38.43736, lng: -78.87226 },
  { name: 'E-Hall', address: 'E-Hall, 1681 Carrier Dr, Harrisonburg, VA', lat: 38.43095, lng: -78.86154 },
  { name: 'Festival Conference and Student Center', address: 'Festival Conference and Student Center, Carrier Dr, Harrisonburg, VA', lat: 38.43276, lng: -78.85938 },
  { name: 'King Hall (CS building)', address: 'King Hall, 701 Carrier Dr, Harrisonburg, VA', lat: 38.43415, lng: -78.8632 },
  { name: 'Edith J. Carrier Arboretum', address: 'Edith J. Carrier Arboretum, Harrisonburg, VA', lat: 38.42882, lng: -78.86472 },
  { name: 'Bridgeforth Stadium', address: 'Bridgeforth Stadium, Champions Dr, Harrisonburg, VA', lat: 38.43515, lng: -78.87305 },
  { name: 'Godwin Hall', address: 'Godwin Hall, Duke Dr, Harrisonburg, VA', lat: 38.43525, lng: -78.87149 },
  { name: 'Court Square', address: 'Court Square, Harrisonburg, VA', lat: 38.44992, lng: -78.86917 },
  { name: 'Harrisonburg Farmers Market', address: 'Harrisonburg Farmers Market, S Liberty St, Harrisonburg, VA', lat: 38.44632, lng: -78.87092 },
  { name: 'Kline’s Dairy Bar', address: 'Kline’s Dairy Bar, E Wolfe St, Harrisonburg, VA', lat: 38.45162, lng: -78.86719 },
  { name: 'Cook Out (East Market St)', address: 'Cook Out, 1688 E Market St, Harrisonburg, VA', lat: 38.43382, lng: -78.84474 },
  { name: 'Purcell Park', address: 'Purcell Park, Harrisonburg, VA', lat: 38.42643, lng: -78.88172 },
  { name: 'Hillandale Park', address: 'Hillandale Park, Harrisonburg, VA', lat: 38.44147, lng: -78.89644 },
  { name: 'Reddish Knob overlook', address: 'Reddish Knob, Augusta County, VA', lat: 38.46259, lng: -79.24166 },
];
const P = (name: string) => PLACES.find((p) => p.name.startsWith(name))!;

// ---------- Fictional people ----------
export const PEOPLE: Person[] = [
  { id: 'p1', name: 'Jane Doe', year: 'Junior', major: 'Nursing', verified: true, color: '#E8B4C8', pronouns: 'she/her', housing: 'Off campus', interests: ['coffee', 'indie', 'thrifting', 'cozygames', 'yoga', 'sunset', 'baking', 'concerts'], lookingFor: ['Study partners', 'Concert and show buddies', 'Someone to eat with'], bio: 'Night-shift nursing student, day-shift coffee addict. Will trade flashcards for Cook Out. Currently stuck on Stardew Valley year 3.' },
  { id: 'p2', name: 'Alex Smith', year: 'Senior', major: 'Kinesiology', verified: true, color: '#B8D4E8', bio: 'Pickup ball every Tuesday. All skill levels.', pronouns: 'he/him', interests: ['pickup', 'gym', 'nba', 'hiphop', 'sportsgames'] },
  { id: 'p3', name: 'Sam Lee', year: 'Sophomore', major: 'Computer Science', verified: true, color: '#C9B8E8', bio: 'CS 345 survivor. Will explain recursion for snacks.', pronouns: 'they/them', interests: ['studygroup', 'rpg', 'dnd', 'anime', 'edm'] },
  { id: 'p4', name: 'Chris Brown', year: 'First-year', major: 'Music', verified: true, color: '#E8D4A8', bio: 'Guitar, open mics, and too many playlists.', pronouns: 'he/him', interests: ['openmic', 'livemusic', 'rock', 'vinyl', 'concerts'] },
  { id: 'p5', name: 'Taylor Jones', year: 'Junior', major: 'Biology', verified: true, color: '#B8E8C4', bio: 'Hikes, birds, and very bad puns.', pronouns: 'she/her', interests: ['hiking', 'outdoors', 'country', 'farmersmarket'] },
  { id: 'p6', name: 'Jordan Miller', year: 'Sophomore', major: 'Art', verified: true, color: '#F2C6A8', bio: 'Thrifting is a sport. I am an athlete.', pronouns: 'she/her', interests: ['thrifting', 'fashion', 'art', 'kpop'] },
  { id: 'p7', name: 'Casey Davis', year: 'Senior', major: 'Business Management', verified: true, color: '#A8C8E8', interests: ['career', 'gameday', 'dukesfootball', 'pop'] },
  { id: 'p8', name: 'Riley Wilson', year: 'First-year', major: 'Health Sciences', verified: true, color: '#E8C8E0', interests: ['firstyear', 'running', 'rnb', 'movienight'] },
  { id: 'p9', name: 'Morgan Clark', year: 'Junior', major: 'Media Arts and Design', verified: true, color: '#D4E8A8', interests: ['film', 'photography', 'indiegames', 'jazz'] },
  { id: 'p10', name: 'Jamie Lewis', year: 'Grad student', major: 'Psychology', verified: true, color: '#E0D0F0', interests: ['quietstudy', 'wellness', 'boardgames', 'classical'] },
];

// ---------- Drops (all student-led) ----------
// The first drop is also used by the "new drop nearby" banner.
export const DROP_ID = 'd-cookout';

export const SEED_DROPS: Drop[] = [
  {
    id: 'd-cookout',
    title: 'Cook Out tray run',
    description: 'Late-night Cook Out run on East Market St. Meet inside at the big booth by the window. Take the bus or walk with a friend. Bring cash or card.',
    category: 'Food',
    hostId: 'p9',
    coHostIds: ['p3'],
    place: P('Cook Out'),
    start: NOW + 40 * MIN,
    durationMin: 60,
    capacity: 6,
    memberIds: ['p3', 'p4', 'p7'],
    vibe: 'Going out',
    tags: ['foodrun', 'latenight', 'meetpeople'],
  },
  {
    id: 'd-hoops',
    title: 'Pickup basketball at UREC',
    description: 'Casual 4v4, all skill levels. We rotate teams so nobody sits out long. Court 3, bring your JAC card.',
    category: 'Sports',
    hostId: 'p2',
    coHostIds: [],
    place: P('UREC'),
    start: NOW + 22 * MIN,
    durationMin: 90,
    capacity: 10,
    memberIds: ['p5', 'p7', 'p9', 'p1', 'p4'],
    vibe: 'Going out',
    tags: ['pickup', 'gym', 'meetpeople'],
  },
  {
    id: 'd-cs345',
    title: 'CS 345 problem set grind',
    description: 'Working through this week’s problem set together. Whiteboard room reserved on the second floor. Questions welcome, answers shared.',
    category: 'Study',
    hostId: 'p3',
    coHostIds: [],
    place: P('Rose Library'),
    start: NOW + 48 * MIN,
    durationMin: 120,
    capacity: 8,
    memberIds: ['p8', 'p10'],
    vibe: 'Studying',
    tags: ['studygroup', 'exams', 'quietstudy'],
  },
  {
    id: 'd-climb',
    title: 'Climbing wall first-timers',
    description: 'First-timer session at the UREC wall. Staff show you how to belay. Shoes provided.',
    category: 'Fitness',
    hostId: 'p2',
    coHostIds: ['p5'],
    place: P('UREC'),
    start: NOW + 55 * MIN,
    durationMin: 60,
    capacity: 4,
    memberIds: ['p3', 'p5', 'p8', 'p9'],
    vibe: 'Going out',
    tags: ['gym', 'meetpeople'],
  },
  {
    id: 'd-stars',
    title: 'Stargazing on the Quad',
    description: 'Blankets, a borrowed telescope, and a star map app. We’ll be on the grass by the Wilson Hall steps. Totally low-key.',
    category: 'Outdoors',
    hostId: 'p5',
    coHostIds: [],
    place: P('The Quad'),
    start: tonightAt(21, 30, 150, NOW),
    durationMin: 75,
    capacity: 8,
    memberIds: ['p6', 'p8'],
    vibe: 'Relaxing',
    tags: ['outdoors', 'latenight', 'meetpeople'],
  },
  {
    id: 'd-openmic',
    title: 'Open mic night at TDU',
    description: 'Sign up to play or just come listen. Sitting together near the front, stage left.',
    category: 'Music',
    hostId: 'p4',
    coHostIds: [],
    place: P('Taylor Down Under'),
    start: tonightAt(20, 0, 110, NOW),
    durationMin: 120,
    capacity: 6,
    memberIds: ['p6', 'p1'],
    vibe: 'Going out',
    tags: ['openmic', 'livemusic', 'art'],
  },
  {
    id: 'd-games',
    title: 'Board games in Madison Union',
    description: 'Catan, Codenames and Uno at the big tables on the second floor. Snacks welcome. Learn any game in 5 minutes.',
    category: 'Games',
    hostId: 'p7',
    coHostIds: ['p10'],
    place: P('Madison Union'),
    start: tonightAt(19, 0, 80, NOW),
    durationMin: 150,
    capacity: 12,
    memberIds: ['p1', 'p2', 'p8', 'p9'],
    vibe: 'Relaxing',
    tags: ['boardgames', 'meetpeople', 'firstyear'],
  },
  {
    id: 'd-klines',
    title: 'Kline’s Dairy Bar after dark',
    description: 'Walking downtown for the flavor of the week. Meet at the front of Kline’s on Wolfe St.',
    category: 'Food',
    hostId: 'p1',
    coHostIds: [],
    place: P('Kline’s'),
    start: tonightAt(21, 0, 135, NOW),
    durationMin: 60,
    capacity: 6,
    memberIds: ['p4'],
    vibe: 'Going out',
    tags: ['foodrun', 'downtown', 'latenight'],
  },
  {
    id: 'd-carrier',
    title: 'Carrier Library focus sprint',
    description: 'Pomodoro study session: 25 on, 5 off. Quiet floor. Stay for one round or all of them.',
    category: 'Study',
    hostId: 'p10',
    coHostIds: [],
    place: P('Carrier Library'),
    start: tonightAt(19, 30, 95, NOW),
    durationMin: 120,
    capacity: 8,
    memberIds: ['p7'],
    vibe: 'Studying',
    tags: ['quietstudy', 'finals'],
  },
  {
    id: 'd-yoga',
    title: 'Sunrise yoga on the Quad',
    description: 'Gentle 30-minute flow for beginners, then coffee. Bring a mat or a towel.',
    category: 'Wellness',
    hostId: 'p8',
    coHostIds: [],
    place: P('The Quad'),
    start: todayAt(7, 30, NOW + DAY),
    durationMin: 45,
    capacity: 10,
    memberIds: ['p1', 'p10'],
    vibe: 'Relaxing',
    tags: ['yoga', 'wellness', 'coffee'],
  },
  {
    id: 'd-lunch',
    title: 'Lunch outside your major',
    description: 'Sit with people from totally different majors at D-Hall. Conversation cards provided if it gets quiet.',
    category: 'Food',
    hostId: 'p1',
    coHostIds: ['p8'],
    place: P('D-Hall'),
    start: todayAt(12, 15, NOW + DAY),
    durationMin: 60,
    capacity: 6,
    memberIds: ['p7', 'p3'],
    vibe: 'Relaxing',
    tags: ['meetpeople', 'firstyear', 'transfer'],
  },
  {
    id: 'd-market',
    title: 'Farmers market walk',
    description: 'Walk downtown to the Harrisonburg Farmers Market. Apple cider donuts are the main objective.',
    category: 'Explore',
    hostId: 'p6',
    coHostIds: [],
    place: P('Harrisonburg Farmers Market'),
    start: weekendAt(6, 9, 30, NOW),
    durationMin: 120,
    capacity: 6,
    memberIds: ['p8', 'p10'],
    vibe: 'Relaxing',
    tags: ['farmersmarket', 'downtown', 'commuter'],
  },
  {
    id: 'd-gameday',
    title: 'Dukes game day meetup',
    description: 'Meeting up before kickoff and sitting together in the student section. Wear purple.',
    category: 'Sports',
    hostId: 'p9',
    coHostIds: ['p2'],
    place: P('Bridgeforth'),
    start: weekendAt(6, 14, 0, NOW),
    durationMin: 210,
    capacity: 15,
    memberIds: ['p1', 'p2', 'p4', 'p6', 'p7'],
    vibe: 'Going out',
    tags: ['gameday', 'dukesfootball', 'meetpeople'],
  },
  {
    id: 'd-reddish',
    title: 'Sunset at Reddish Knob',
    description: 'Golden hour at the overlook, 360-degree views. You’ll need your own ride; only carpool with people you already know. Bring a layer, it gets windy.',
    category: 'Outdoors',
    hostId: 'p5',
    coHostIds: [],
    place: P('Reddish Knob'),
    start: weekendAt(6, 17, 0, NOW),
    durationMin: 150,
    capacity: 6,
    memberIds: ['p2', 'p9'],
    vibe: 'Going out',
    tags: ['sunset', 'hiking', 'roadtrip'],
  },
  {
    id: 'd-arbo',
    title: 'Arboretum slow walk',
    description: 'Quiet loop around the Edith J. Carrier Arboretum. Phones in pockets, coffee in hand.',
    category: 'Wellness',
    hostId: 'p10',
    coHostIds: [],
    place: P('Edith J. Carrier'),
    start: weekendAt(0, 10, 0, NOW),
    durationMin: 60,
    capacity: 6,
    memberIds: ['p8'],
    vibe: 'Relaxing',
    tags: ['outdoors', 'wellness', 'photography'],
  },
  {
    id: 'd-thrift',
    title: 'Thrift run downtown',
    description: 'Hitting a few downtown thrift spots. $15 challenge: best fit wins bragging rights.',
    category: 'Explore',
    hostId: 'p6',
    coHostIds: ['p1'],
    place: P('Court Square'),
    start: weekendAt(0, 14, 0, NOW),
    durationMin: 120,
    capacity: 5,
    memberIds: ['p1', 'p4'],
    vibe: 'Going out',
    tags: ['thrifting', 'downtown'],
  },
];

// ---------- Mock group-chat messages ----------
export const SEED_MESSAGES: Record<string, { authorId: string; text: string; minsAgo: number }[]> = {
  _default: [
    { authorId: 'host', text: 'Hey all! I’ll be in a purple JMU hoodie so you can find me.', minsAgo: 90 },
    { authorId: 'm0', text: 'First time doing one of these, excited!', minsAgo: 55 },
    { authorId: 'm1', text: 'Same. See you there!', minsAgo: 20 },
  ],
  'd-cookout': [
    { authorId: 'host', text: 'Grabbing the big booth by the window. Look for the purple hoodie.', minsAgo: 30 },
    { authorId: 'm0', text: 'Chocolate cheesecake shake or nothing.', minsAgo: 18 },
    { authorId: 'm1', text: 'Walking over with a friend, see you there!', minsAgo: 6 },
  ],
};

// ---------- MyMadison (mock) class schedules ----------
const C = (code: string, title: string, days: number[], start: string, end: string, building: string, room: string): ClassMeeting => ({ code, title, days, start, end, building, room });
const GENED = [C('WRTC 103', 'Critical Reading and Writing', [2, 4], '9:35', '10:50', 'Harrison Hall', '2105'), C('GHUM 200', 'Global Experience', [1, 3, 5], '11:30', '12:20', 'Wilson Hall', '1002')];
const SCHEDULES: Record<string, ClassMeeting[]> = {
  'Computer Science': [C('CS 345', 'Data Structures and Algorithms', [1, 3, 5], '10:20', '11:10', 'King Hall', '259'), C('MATH 227', 'Discrete Structures II', [2, 4], '11:20', '12:35', 'Roop Hall', '107'), C('CS 261', 'Computer Systems I', [2, 4], '14:20', '15:35', 'King Hall', '248'), GENED[1]],
  Psychology: [C('PSYC 250', 'Research Methods', [1, 3, 5], '10:20', '11:10', 'Miller Hall', '1101'), C('PSYC 270', 'Abnormal Psychology', [2, 4], '12:45', '14:00', 'Miller Hall', '2125'), C('MATH 220', 'Elementary Statistics', [1, 3], '13:50', '15:05', 'Roop Hall', '103'), GENED[0]],
  Nursing: [C('NSG 325', 'Adult Health I', [1, 3], '8:00', '10:30', 'Health and Behavioral Studies', '1104'), C('BIO 290', 'Human Anatomy', [2, 4], '11:20', '12:35', 'Bioscience', '1007'), C('NSG 330', 'Clinical Lab', [5], '13:00', '16:00', 'Health and Behavioral Studies', '2008')],
  Biology: [C('BIO 250', 'Ecology and Evolution', [1, 3, 5], '9:10', '10:00', 'Bioscience', '2007'), C('CHEM 131', 'General Chemistry I', [2, 4], '9:35', '10:50', 'Physics and Chemistry', '1203'), C('BIO 250L', 'Ecology Lab', [3], '14:00', '16:50', 'Bioscience', '3016')],
  'Business Management': [C('COB 300', 'Integrated Business', [1, 3], '12:40', '14:55', 'Hartman Hall', '1007'), C('ECON 201', 'Microeconomics', [2, 4], '9:35', '10:50', 'Zane Showker Hall', '107'), GENED[1]],
  Music: [C('MUS 241', 'Music Theory III', [1, 3, 5], '9:10', '10:00', 'Music Building', '142'), C('MUAP 300', 'Guitar Ensemble', [2, 4], '16:00', '17:15', 'Forbes Center', 'Recital Hall'), GENED[0]],
  Kinesiology: [C('KIN 302', 'Exercise Physiology', [2, 4], '9:35', '10:50', 'Godwin Hall', '338'), C('KIN 310', 'Biomechanics', [1, 3], '11:30', '12:45', 'Godwin Hall', '133'), GENED[1]],
};
export function scheduleFor(major: string): ClassMeeting[] {
  return SCHEDULES[major] ?? [...GENED, C('MATH 220', 'Elementary Statistics', [1, 3], '13:50', '15:05', 'Roop Hall', '103'), C('ISAT 160', 'Intro to Problem Solving', [2, 4], '14:20', '15:35', 'ISAT/CS', '159')];
}

// ---------- Forum ----------
export const SEED_POSTS: ForumPost[] = [
  {
    id: 'f1',
    authorId: 'p8',
    title: 'Where do people actually study late at night?',
    body: 'Carrier closes earlier than I expected on weekends. Any spots that stay open late and aren’t dead silent?',
    tags: ['quietstudy', 'firstyear', 'latenight'],
    at: NOW - 3 * HOUR,
    replies: [
      { id: 'r1', authorId: 'p3', text: 'King Hall lobby is open late and has outlets everywhere.', at: NOW - 2 * HOUR },
      { id: 'r2', authorId: 'p7', text: 'Madison Union has tables until close and there are always people around.', at: NOW - 80 * MIN },
    ],
  },
  {
    id: 'f2',
    authorId: 'p4',
    title: 'Best way downtown without a car?',
    body: 'Trying to get to the farmers market and Kline’s. Which bus should I take?',
    tags: ['downtown', 'commuter', 'farmersmarket'],
    at: NOW - 7 * HOUR,
    replies: [{ id: 'r3', authorId: 'p6', text: 'HDPT buses are free with your JAC card. Check the Transit app for times.', at: NOW - 6 * HOUR }],
  },
  {
    id: 'f3',
    authorId: 'p3',
    title: 'Anyone else feel weird eating alone at D-Hall?',
    body: 'Honest question. I always end up grabbing takeout. How did you find people to sit with?',
    tags: ['meetpeople', 'foodrun', 'firstyear'],
    at: NOW - 1 * DAY,
    replies: [
      { id: 'r4', authorId: 'p1', text: 'Totally normal! The "Lunch outside your major" drop is made for this.', at: NOW - 20 * HOUR },
      { id: 'r5', authorId: 'p10', text: 'Lots of people eat solo. If you want company, club tables are super welcoming.', at: NOW - 18 * HOUR },
    ],
  },
  {
    id: 'f4',
    authorId: 'p2',
    title: 'Beginner hikes within 30 minutes of campus?',
    body: 'Just got a car. Reddish Knob is on my list. What else?',
    tags: ['hiking', 'outdoors', 'sunset'],
    at: NOW - 2 * DAY,
    replies: [{ id: 'r6', authorId: 'p5', text: 'Hone Quarry and the Massanutten Storybook Trail are both easy and pretty.', at: NOW - 40 * HOUR }],
  },
  {
    id: 'f5',
    authorId: 'p6',
    title: 'How do I book a counseling appointment?',
    body: 'Not urgent, just want to talk to someone about stress this semester. Is it free?',
    tags: ['wellness', 'firstyear'],
    at: NOW - 3 * DAY,
    replies: [{ id: 'r7', authorId: 'p10', text: 'Yes, it’s free for students. Call 540-568-6552 or walk in. The shield button up top has the numbers too.', at: NOW - 70 * HOUR }],
  },
  {
    id: 'f6',
    authorId: 'p9',
    title: 'Student section tips for the next home game?',
    body: 'Transfer student, first JMU game. When should I get there and where do people sit?',
    tags: ['gameday', 'dukesfootball', 'transfer'],
    at: NOW - 5 * HOUR,
    replies: [{ id: 'r8', authorId: 'p2', text: 'Get there an hour early, the student section fills fast. Wear purple!', at: NOW - 4 * HOUR }],
  },
  {
    id: 'f7',
    authorId: 'p7',
    title: 'Internship fair: worth it as a sophomore?',
    body: 'Feels early but people keep saying go. Did anyone get anything out of it?',
    tags: ['career', 'clubs'],
    at: NOW - 30 * HOUR,
    replies: [],
  },
  {
    id: 'f8',
    authorId: 'p5',
    title: 'Good thrift stores downtown?',
    body: 'Looking for flannels before it gets cold. Where should I go?',
    tags: ['thrifting', 'downtown'],
    at: NOW - 9 * HOUR,
    replies: [{ id: 'r9', authorId: 'p6', text: 'There are a few around Court Square. Join the thrift drop on Sunday!', at: NOW - 8 * HOUR }],
  },
  {
    id: 'f9',
    authorId: 'p1',
    title: 'International students: where do you find food from home?',
    body: 'Missing home cooking. Any grocery stores or restaurants you’d recommend?',
    tags: ['international', 'cooking', 'culture'],
    at: NOW - 4 * DAY,
    replies: [],
  },
];

// ---------- Emergency ----------
// Sources: jmu.edu/police and jmu.edu/counselingctr/emergency-assistance.shtml
export const EMERGENCY_CONTACTS = [
  { id: 'police', label: 'JMU Police', sub: 'Emergency line, 24/7 · non-emergency 540-568-6913', phone: '540-568-6911' },
  { id: 'ems', label: 'Fire / EMS', sub: 'Fire, medical, or rescue', phone: '911' },
  { id: 'counseling', label: 'JMU Counseling Center', sub: 'After hours, press 1 for the crisis line', phone: '540-568-6552' },
  { id: 'lifeline', label: '988 Lifeline', sub: 'Call or text, 24/7', phone: '988' },
];

export const NEARBY_SERVICES = [
  { name: 'University Health Center', kind: 'Health', distance: '0.3 mi', walk: '6 min walk' },
  { name: 'JMU Counseling Center', kind: 'Counseling', distance: '0.4 mi', walk: '8 min walk' },
  { name: 'JMU Police Department', kind: 'Police', distance: '0.6 mi', walk: '12 min walk' },
  { name: 'Sentara RMH Medical Center', kind: 'Hospital (ER)', distance: '4.1 mi', walk: '10 min drive' },
];

export const HOST_RULES = [
  'Meet in public places, especially for the first meetup.',
  'Post accurate details. The drop must match what you describe.',
  'No alcohol, drugs, or anything that pressures people.',
  'No offering rides to people you don’t know.',
  'Upload an update photo within 30 minutes of the start time.',
  'Anyone can leave a drop at any time, no questions asked.',
];
