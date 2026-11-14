/**
 * Blocked-words filter for anything students post (drops, forum, replies, chat, bios, tags).
 * It runs on the device before posting and explains why something can't go up.
 *
 * To add a word: put it in the right RULES list below. Patterns are regular expressions
 * matched against lowercased text, with common tricks undone (p4rty -> party, partyyy -> party).
 */

export type Flag = { category: string; match: string; message: string };

type Rule = {
  category: string;
  message: string;
  patterns: RegExp[];
  /** Skip this rule when the text also matches one of these (e.g. "watch party"). */
  unless?: RegExp[];
};

const w = (s: string) => new RegExp(`\\b(?:${s})\\b`, 'i');

const RULES: Rule[] = [
  {
    category: 'party',
    message: 'DukeDrop is for small, sober hangouts, so parties can’t be posted.',
    patterns: [
      w('part(?:y|ies|ying)|kickbacks?|ragers?|dart(?:y|ies)|frat (?:night|house)|afterpart(?:y|ies)'),
      w('pre ?-?gam(?:e|es|ing)|open bar|byo[bl]?'),
    ],
    // Everyday uses of "party" that aren't parties.
    unless: [/\b(?:watch|study|pizza|tea|book|craft|search|third|political) part(?:y|ies)\b|\bparty games?\b/i],
  },
  {
    category: 'function',
    message: 'At JMU a “function” means a party. DukeDrop is for small, sober hangouts, so those can’t be posted.',
    patterns: [w('functions?|functs?')],
    // "function" from class or coding ("recursive function", "a function of x", "my python homework").
    unless: [
      /\bfunctions? (?:of|in|calls?|that|returns?|definitions?|notation|composition)\b/i,
      /\b(?:recursive|math|python|java|javascript|helper|linear|quadratic|exponential|cubic|lambda|wave|inverse|trig|rational|piecewise|hash|sort|main|async) functions?\b/i,
      /\b(?:code|coding|python|java|javascript|recursion|derivatives?|algebra|calculus|calc|homework|hw|cs ?\d{3}|math ?\d{3})\b/i,
    ],
  },
  {
    category: 'alcohol',
    message: 'No alcohol. Drops and posts need to be okay for everyone, including students under 21.',
    patterns: [
      w('alcohol|booze|liquor|vodka|tequila|whiskey|rum|beers?|kegs?|keggers?|jungle juice|white claws?|wine night|natty|bud light'),
      w('drunk|wasted|hammered|blackout|tipsy|buzzed|shitfaced|get lit|getting lit'),
      w('beer pong|flip cup|drinking games?|jello shots?|taking shots|shotgun(?:ning)? (?:a )?beers?|bar ?crawl'),
      w('fake ids?'),
    ],
  },
  {
    category: 'drugs',
    message: 'No drugs or selling prescriptions.',
    patterns: [w('weed|420|edibles?|blunts?|bongs?|dab pens?|dabs|thc|molly|mdma|ecstasy|cocaine|shrooms|acid trip|lsd|xans?|xanax|percs?|adderall|addys?|plug for|ketamine|oxy')],
  },
  {
    category: 'sexual',
    message: 'Keep it friendly. DukeDrop isn’t for hookups or explicit posts.',
    patterns: [w('hook ?ups?|dtf|nudes?|sexting|nsfw|fwb|netflix and chill|sugar (?:daddy|baby)')],
  },
  {
    category: 'harassment',
    message: 'That language isn’t allowed. Be kind to other Dukes.',
    patterns: [w('kys|kill yourself|go die|you(?:\'re| are) (?:so )?(?:ugly|fat|worthless|stupid)|retard(?:ed)?|fuck (?:you|off)|stfu')],
  },
  {
    category: 'money',
    message: 'No selling, cover charges or payment requests. Drops are free.',
    patterns: [w('cover charge|venmo me|cashapp me|cash app me|zelle me|pay (?:at|to get in)|\\$\\d+ (?:to get in|entry|cover)|tickets? for sale|selling (?:tickets|my)')],
  },
  {
    category: 'contact',
    message: 'Don’t post phone numbers or home addresses. Use the group chat to coordinate.',
    patterns: [/\b(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/, w('text me at|my (?:number|cell) is|my address is|come to my (?:dorm|room|apartment|apt|house|place)')],
    // Official JMU numbers (540-568-xxxx) are fine to share.
    unless: [/\b\(?540\)?[\s.-]?568[\s.-]?\d{4}\b/],
  },
];

/** Undo common tricks so "P4RTYYY" and "p@rty" still match. */
function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/(?<=[a-z])[0@4]|[0@4](?=[a-z])/g, (c) => ({ '0': 'o', '@': 'a', '4': 'a' })[c] ?? c)
    .replace(/(?<=[a-z])[1!](?=[a-z])/g, 'i')
    .replace(/(?<=[a-z])3(?=[a-z])/g, 'e')
    .replace(/(?<=[a-z])\$|\$(?=[a-z])/g, 's')
    .replace(/([a-z])\1{2,}/g, '$1') // partyyyy -> party
    .replace(/\b([a-z])[.\-_*]+(?=[a-z]\b)/g, '$1') // p.a.r.t.y -> party
    .replace(/#/g, ' ');
}

/** Returns the first problem found in any of the given text fields, or null if it's fine to post. */
export function checkText(...fields: (string | undefined)[]): Flag | null {
  const raw = fields.filter(Boolean).join(' \n ');
  if (!raw.trim()) return null;
  const text = normalize(raw);
  for (const rule of RULES) {
    if (rule.unless?.some((u) => u.test(text))) continue;
    for (const p of rule.patterns) {
      const m = text.match(p);
      if (m) return { category: rule.category, match: m[0], message: rule.message };
    }
  }
  return null;
}

/** One-line message to show under a form: what was caught and why. */
export const flagMessage = (f: Flag) => `“${f.match}” can’t be posted. ${f.message}`;
