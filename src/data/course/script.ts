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
  { char: 'त', roman: 'ta', exampleWordId: 105 }, // तातो
  { char: 'थ', roman: 'tha', exampleWordId: 260 }, // थाकेको
  { char: 'द', roman: 'da', exampleWordId: 290 }, // दाँत
  { char: 'ब', roman: 'ba', exampleWordId: 217 }, // बस
  { char: 'भ', roman: 'bha', exampleWordId: 89 }, // भोलि
  { char: 'र', roman: 'ra', exampleWordId: 36 },  // रातो
  { char: 'स', roman: 'sa', exampleWordId: 99 },  // सानो
  { char: 'ह', roman: 'ha', exampleWordId: 158 }, // हात
  { char: 'ल', roman: 'la', exampleWordId: 138 }, // लिनु
  { char: 'ज', roman: 'ja', exampleWordId: 211 }, // जाडो
  { char: 'च', roman: 'cha', exampleWordId: 106 }, // चिसो
  { char: 'छ', roman: 'chha', exampleWordId: 213 }, // छाता
  // Retroflex: tongue curled back
  { char: 'ट', roman: 'ṭa', exampleWordId: 153 }, // टाउको
  { char: 'ठ', roman: 'ṭha', exampleWordId: 98 }, // ठूलो
  { char: 'ड', roman: 'ḍa', exampleWordId: 245 }, // डाक्टर
];

const byChar = new Map(scriptLetters.map(l => [l.char, l]));

export function getLetter(char: string): ScriptLetter | undefined {
  return byChar.get(char);
}
