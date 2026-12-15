import { isPronunciationMatch } from '../hooks/useSpeechRecognition';

/**
 * Fold romanized Nepali into one canonical spelling so the many ways people
 * type it (textbook, chat/SMS style) compare equal: "ke chha" ≈ "k xa ra" ≈ "ke 6a".
 * Applied to both the typed text and the stored `Word.roman`.
 */
export function canonicalRoman(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // ĩ → i
    .replace(/\s+/g, '')
    .replace(/6/g, 'chha') // chat shorthand: "k 6" = "ke chha"
    .replace(/chh|ch|x/g, 'c') // छ / च: chha, cha, xa
    .replace(/sh/g, 's') // श / ष / स
    .replace(/ph|f/g, 'f') // फ: phohor, fohor
    .replace(/[vw]/g, 'b') // व / ब: swagat, sbagat, vimansthal
    .replace(/z/g, 'j') // ज: nazik, najik
    .replace(/q/g, 'k')
    .replace(/ee/g, 'i') // long vowels: aama/ama, didi/deedee
    .replace(/oo/g, 'u')
    .replace(/(.)\1+/g, '$1'); // doubled letters: bachcha, kaattik, aa
}

/** Typed romanized answer vs the expected `Word.roman`, tolerant of spelling style and small typos. */
export function isRomanMatch(typed: string, expected: string): boolean {
  const a = canonicalRoman(typed);
  const b = canonicalRoman(expected);
  if (!a || !b) return false;
  return isPronunciationMatch(a, b);
}
