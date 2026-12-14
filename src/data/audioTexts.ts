// Every fixed Nepali string the app can speak. scripts/generate-audio.ts voices each one.
// Pure data imports only: this file must stay importable from Node.
import { vocab } from './vocabList';
import { courseSentences } from './course/sentences';
import { scriptLetters } from './course/script';
import { sentenceExercises, fillBlankExercises } from './sentences';
import { phrases } from './phrases';
import { grammarTips } from './grammar';
import { cultureCards } from './culture';
import { stories } from './stories';
import { audioKey } from '../utils/audioKey';

export function collectAudioTexts(): string[] {
  const out: string[] = [];
  vocab.forEach(w => out.push(w.nepali));
  scriptLetters.forEach(l => out.push(l.char));
  courseSentences.forEach(s => out.push(s.tokens.join(' ')));
  sentenceExercises.forEach(s => out.push(s.tokens.join(' ')));
  fillBlankExercises.forEach(f => out.push(f.nepaliParts[0] + f.answer + f.nepaliParts[1]));
  phrases.forEach(p => out.push(p.nepali));
  grammarTips.forEach(t => t.examples.forEach(e => out.push(e.nepali)));
  cultureCards.forEach(c => (c.examples ?? []).forEach(e => out.push(e.nepali)));
  stories.forEach(s => s.paragraphs.forEach(p => out.push(p.nepali)));
  return [...new Set(out.map(audioKey).filter(Boolean))];
}
