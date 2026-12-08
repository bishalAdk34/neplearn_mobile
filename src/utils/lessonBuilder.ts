import { vocab, type Word } from '../data/vocab';
import type {
  Exercise,
  Lesson,
  McqExercise,
  McqOption,
  MatchExercise,
  CourseSentence,
} from '../data/course/types';
import { getSentence } from '../data/course/sentences';
import { getLetter, scriptLetters } from '../data/course/script';

export type Rng = () => number;

/** Small seeded PRNG (mulberry32) so lessons are reproducible in tests. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWith<T>(arr: T[], rng: Rng): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const wordById = new Map(vocab.map(w => [w.id, w]));

export function getWord(id: number): Word | undefined {
  return wordById.get(id);
}

function resolveWords(ids: number[] | undefined): Word[] {
  return (ids ?? []).map(id => wordById.get(id)).filter((w): w is Word => !!w);
}

/** Distractors: prefer other lesson words, then same category, then anything. */
function pickDistractors(target: Word, pool: Word[], count: number, rng: Rng): Word[] {
  const seen = new Set<string>([target.english, target.nepali]);
  const out: Word[] = [];
  const tryAdd = (cands: Word[]) => {
    for (const w of shuffleWith(cands, rng)) {
      if (out.length >= count) return;
      if (w.id === target.id || seen.has(w.english) || seen.has(w.nepali)) continue;
      seen.add(w.english);
      seen.add(w.nepali);
      out.push(w);
    }
  };
  tryAdd(pool);
  tryAdd(vocab.filter(w => w.category === target.category));
  tryAdd(vocab);
  return out;
}

/** Nepali → English (recognition). */
function recognitionMcq(word: Word, pool: Word[], rng: Rng, key: string): McqExercise {
  const options: McqOption[] = shuffleWith(
    [word, ...pickDistractors(word, pool, 3, rng)].map(w => ({ id: String(w.id), label: w.english })),
    rng,
  );
  return {
    type: 'mcq', key, wordIds: [word.id],
    instruction: 'What does this mean?',
    prompt: word.nepali, promptSub: word.roman, image: word.image,
    tts: { text: word.nepali, lang: 'ne-NP' },
    options, answerId: String(word.id), answerText: word.english,
  };
}

/** English → Nepali (production). Options show Devanagari with roman underneath. */
function productionMcq(word: Word, pool: Word[], rng: Rng, key: string): McqExercise {
  const options: McqOption[] = shuffleWith(
    [word, ...pickDistractors(word, pool, 3, rng)].map(w => ({ id: String(w.id), label: w.nepali, sub: w.roman })),
    rng,
  );
  return {
    type: 'mcq', key, wordIds: [word.id],
    instruction: 'Choose the Nepali',
    prompt: word.english, image: word.image,
    options, answerId: String(word.id), answerText: `${word.nepali} (${word.roman})`,
  };
}

function wordMatch(words: Word[], rng: Rng, key: string): MatchExercise {
  const picked = shuffleWith(words, rng).slice(0, 5);
  return {
    type: 'match', key, wordIds: picked.map(w => w.id),
    pairs: picked.map(w => ({ id: String(w.id), left: w.english, right: w.nepali, rightSub: w.roman })),
  };
}

/** listen-type grades roman spelling; skip words whose roman is ambiguous. */
function isListenable(w: Word): boolean {
  return !/[/(]/.test(w.roman) && w.roman.length <= 16;
}

function sentenceExercises(s: CourseSentence, rng: Rng, keyBase: string, withBlank: boolean): Exercise[] {
  const out: Exercise[] = [];
  const bank = shuffleWith(
    [
      ...s.tokens.map((t, i) => ({ token: t, roman: s.romanTokens[i] })),
      ...s.distractors.map(t => ({ token: t })),
    ],
    rng,
  );
  out.push({ type: 'build', key: `${keyBase}-build`, wordIds: s.wordIds, sentence: s, bankTokens: bank });
  if (withBlank && s.blank) {
    out.push({
      type: 'fillBlank', key: `${keyBase}-blank`, wordIds: s.wordIds, sentence: s,
      options: shuffleWith(s.blank.options, rng),
    });
  }
  return out;
}

function scriptExercises(lesson: Lesson, rng: Rng): Exercise[] {
  const letters = (lesson.letters ?? []).map(getLetter).filter((l): l is NonNullable<typeof l> => !!l);
  const out: Exercise[] = [];
  // Distractor letters: other letters in this lesson first, then earlier letters.
  const letterPool = (char: string) => {
    const same = letters.filter(l => l.char !== char);
    const rest = scriptLetters.filter(l => l.char !== char && !letters.includes(l));
    return [...shuffleWith(same, rng), ...shuffleWith(rest, rng)].slice(0, 3);
  };

  letters.forEach((l, i) => {
    // See the letter → pick its sound
    out.push({
      type: 'mcq', key: `sc-${i}-sound`, wordIds: [],
      instruction: 'What sound does this letter make?',
      prompt: l.char, tts: { text: l.char, lang: 'ne-NP' },
      options: shuffleWith([l, ...letterPool(l.char)].map(x => ({ id: x.char, label: x.roman })), rng),
      answerId: l.char, answerText: `${l.char} = ${l.roman}`,
    });
  });
  letters.forEach((l, i) => {
    // Hear/see the sound → pick the letter
    out.push({
      type: 'mcq', key: `sc-${i}-char`, wordIds: [],
      instruction: 'Which letter is this?',
      prompt: l.roman, tts: { text: l.char, lang: 'ne-NP' },
      options: shuffleWith([l, ...letterPool(l.char)].map(x => ({ id: x.char, label: x.char })), rng),
      answerId: l.char, answerText: `${l.roman} = ${l.char}`,
    });
  });
  if (letters.length >= 2) {
    out.push({
      type: 'match', key: 'sc-match', wordIds: [],
      pairs: letters.map(l => ({ id: l.char, left: l.roman, right: l.char })),
    });
  }
  // Read whole words that use these letters.
  const examples = resolveWords(lesson.reviewWordIds);
  examples.forEach((w, i) => out.push(recognitionMcq(w, examples, rng, `sc-word-${i}`)));
  return out;
}

/**
 * Build the exercise sequence for a lesson. Course direction is fixed:
 * the course teaches Nepali to English speakers.
 */
export function buildLesson(lesson: Lesson, rng: Rng = Math.random): Exercise[] {
  if (lesson.kind === 'script') return scriptExercises(lesson, rng);

  const newWords = resolveWords(lesson.newWordIds);
  const reviewWords = resolveWords(lesson.reviewWordIds);
  const sentences = (lesson.sentenceIds ?? []).map(getSentence).filter((s): s is CourseSentence => !!s);
  const pool = [...newWords, ...reviewWords];
  const out: Exercise[] = [];

  if (lesson.kind === 'words') {
    // 1. Introduce each new word, immediately followed by a recognition check.
    newWords.forEach(w => {
      out.push({ type: 'intro', key: `intro-${w.id}`, wordIds: [w.id], word: w });
      out.push(recognitionMcq(w, pool, rng, `rec-${w.id}`));
    });
    // 2. Production for up to 3 new words, in shuffled order.
    shuffleWith(newWords, rng).slice(0, 3).forEach(w => out.push(productionMcq(w, pool, rng, `prod-${w.id}`)));
    // 3. Review words: one mixed-direction question each (max 2).
    shuffleWith(reviewWords, rng).slice(0, 2).forEach((w, i) =>
      out.push(i % 2 === 0 ? productionMcq(w, pool, rng, `rv-${w.id}`) : recognitionMcq(w, pool, rng, `rv-${w.id}`)),
    );
    // 4. Match pairs over everything in play.
    if (pool.length >= 3) out.push(wordMatch(pool, rng, 'match'));
    // 5. Listening.
    shuffleWith(newWords.filter(isListenable), rng).slice(0, 2).forEach(w =>
      out.push({ type: 'listenType', key: `listen-${w.id}`, wordIds: [w.id], word: w }),
    );
    // 6. Sentences (max 3 to keep lessons around 3 minutes).
    // One fill-blank per lesson keeps it short: use the first sentence that has one.
    const lessonSentences = sentences.slice(0, 3);
    const blankIdx = lessonSentences.findIndex(s => !!s.blank);
    lessonSentences.forEach((s, i) => out.push(...sentenceExercises(s, rng, `s${i}`, i === blankIdx)));
    return out;
  }

  // Review lesson: a mixed bag drawn from the whole unit.
  const sample = shuffleWith(reviewWords, rng).slice(0, 8);
  sample.forEach((w, i) =>
    out.push(i % 2 === 0 ? productionMcq(w, reviewWords, rng, `rv-${w.id}`) : recognitionMcq(w, reviewWords, rng, `rv-${w.id}`)),
  );
  if (reviewWords.length >= 3) out.push(wordMatch(reviewWords, rng, 'match'));
  shuffleWith(reviewWords.filter(isListenable), rng).slice(0, 2).forEach(w =>
    out.push({ type: 'listenType', key: `listen-${w.id}`, wordIds: [w.id], word: w }),
  );
  shuffleWith(sentences, rng).slice(0, 3).forEach((s, i) => out.push(...sentenceExercises(s, rng, `s${i}`, true)));
  return out;
}

/** Correct answer for a build exercise, as a single string. */
export function sentenceText(s: CourseSentence): string {
  return s.tokens.join(' ');
}

/** Player queue helper: a wrong answer re-queues the exercise at the end. */
export function requeue(queue: Exercise[], index: number, attempt: number): Exercise[] {
  const ex = queue[index];
  return [...queue, { ...ex, key: `${ex.key}-retry${attempt}` } as Exercise];
}
