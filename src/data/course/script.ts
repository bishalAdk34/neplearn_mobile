import type { ScriptLetter } from './types';

/** Devanagari letters taught in script lessons, in teaching order. */
export const scriptLetters: ScriptLetter[] = [
  // Vowels
  { char: 'अ', roman: 'a', exampleWordId: 65 },   // अण्डा
  { char: 'आ', roman: 'aa', exampleWordId: 46 },  // आमा
  { char: 'इ', roman: 'i' },
  { char: 'ई', roman: 'ii' },
  // Consonants
  { char: 'क', roman: 'ka', exampleWordId: 300 }, // कुखुरा
  { char: 'ख', roman: 'kha', exampleWordId: 309 }, // खाजा
  { char: 'ग', roman: 'ga', exampleWordId: 306 }, // गुलियो
  { char: 'म', roman: 'ma', exampleWordId: 70 },  // मोमो
  { char: 'न', roman: 'na', exampleWordId: 68 },  // नुन
  { char: 'प', roman: 'pa', exampleWordId: 58 },  // पानी
];

const byChar = new Map(scriptLetters.map(l => [l.char, l]));

export function getLetter(char: string): ScriptLetter | undefined {
  return byChar.get(char);
}
