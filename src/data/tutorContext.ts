import { vocab } from './vocabList';
import { phrases } from './phrases';
import { grammarTips } from './grammar';
import { courseSentences } from './course/sentences';
import { canonicalRoman } from '../utils/romanMatch';

// Turns app data into prompt text for Aama: what the learner knows, and the
// app's own Nepali for whatever they just asked about. LLMs are shaky at
// Nepali, so grounding them in our content keeps answers correct.

type Entry = { nepali: string; roman: string; english: string };

const MAX_KNOWN_WORDS = 40;
const MAX_MISTAKES = 8;
const MAX_REFERENCES = 8;

const STOP_WORDS = new Set(
  ('a an the is are am was were be been do does did i im you he she it we they me my your his her our their this that ' +
    'to of in on at for with and or but not no so if how what when where who why which can could would should will ' +
    'say said tell teach explain mean means meaning word words nepali english language please want know learn ' +
    'between difference right correct wrong about some more give use using practice conversation').split(' '),
);

const wordById = new Map(vocab.map(w => [w.id, w]));

const entries: Entry[] = [
  ...phrases,
  ...courseSentences.map(s => ({
    nepali: s.tokens.join(' '),
    roman: s.romanTokens.join(' '),
    english: s.english,
  })),
  ...vocab,
];

const formatEntry = (e: Entry) => `${e.nepali} | ${e.roman} | ${e.english}`;

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/['’]/g, '')
    .split(/[^a-z0-9\u0900-\u097F]+/)
    .filter(Boolean);
}

/** "eating"/"eats" → "eat", so simple inflections still match. */
function stem(word: string): string {
  return word.length > 4 ? word.replace(/(ing|es|s)$/, '') : word;
}

const index = entries.map(entry => ({
  entry,
  english: new Set(tokenize(entry.english).filter(t => !STOP_WORDS.has(t)).map(stem)),
  roman: new Set(tokenize(entry.roman).map(canonicalRoman)),
  nepali: new Set(tokenize(entry.nepali)),
}));

/** App content matching the message in English, romanized Nepali or Devanagari, best first. */
export function findReferences(message: string, limit = MAX_REFERENCES): Entry[] {
  const tokens = [...new Set(tokenize(message))].filter(t => !STOP_WORDS.has(t));
  if (tokens.length === 0) return [];

  const seen = new Set<string>();
  return index
    .map(({ entry, english, roman, nepali }) => {
      let hits = 0;
      for (const t of tokens) {
        // Very short roman tokens ("ma", "ho") match nearly everything.
        if (english.has(stem(t)) || nepali.has(t) || (t.length > 2 && roman.has(canonicalRoman(t)))) hits++;
      }
      // Prefer entries mostly about the query over long ones that mention it.
      return { entry, score: hits === 0 ? 0 : hits + hits / Math.max(english.size, hits) };
    })
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(r => r.entry)
    .filter(e => !seen.has(e.nepali) && !!seen.add(e.nepali))
    .slice(0, limit);
}

/** Chat-style "janxu", "parxa" → "janchhu", "parchha". Leaves English words ("next", "taxi") alone. */
export function expandChatSpelling(message: string): string {
  return message.replace(/x(?=(a|u|an|in|au|aun|ou)\b)/gi, 'chh');
}

export interface TutorContextInput {
  message: string;
  learnedIds: number[];
  /** Word ids the learner keeps missing, most recent first. */
  mistakeIds?: number[];
  currentLessonTitle?: string;
}

export function buildTutorContext({
  message,
  learnedIds,
  mistakeIds = [],
  currentLessonTitle,
}: TutorContextInput): string {
  const toLines = (ids: number[]) =>
    ids.flatMap(id => {
      const w = wordById.get(id);
      return w ? [formatEntry(w)] : [];
    });

  const sections: string[] = [];

  const known = toLines(learnedIds.slice(-MAX_KNOWN_WORDS));
  sections.push(
    known.length > 0
      ? `LEARNER KNOWS ${learnedIds.length} words. Most recent:\n${known.join('\n')}`
      : 'LEARNER KNOWS no words yet: start from zero.',
  );

  const missed = toLines(mistakeIds.slice(0, MAX_MISTAKES));
  if (missed.length > 0) sections.push(`LEARNER KEEPS MISSING (work these in when natural):\n${missed.join('\n')}`);

  if (currentLessonTitle) sections.push(`CURRENT COURSE LESSON: ${currentLessonTitle}`);

  const refs = findReferences(message).map(formatEntry);
  const words = new Set(tokenize(message));
  const tip = grammarTips.find(t =>
    tokenize(t.title).some(w => w.length > 3 && !STOP_WORDS.has(w) && words.has(w)),
  );
  if (tip) refs.push(`Grammar - ${tip.title}: ${tip.explanation}`, ...tip.examples.map(formatEntry));
  if (refs.length > 0) {
    sections.push(`REFERENCE from the app (use this Nepali when it fits the question, ignore the rest):\n${refs.join('\n')}`);
  }

  const expanded = expandChatSpelling(message);
  if (expanded !== message) {
    sections.push(`The learner typed chat spelling, which is fine. Read their message as: "${expanded}". Judge that version, and never call x spelling a mistake.`);
  }

  return sections.join('\n\n');
}
