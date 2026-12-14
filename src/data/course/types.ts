import type { Word } from '../vocab';

export type LessonKind = 'words' | 'script' | 'review';

export interface Lesson {
  /** Stable id, e.g. 'u1-l2'. Never rename once shipped — progress is keyed by it. */
  id: string;
  title: string;
  kind: LessonKind;
  /** Words taught for the first time (marked learned on completion). */
  newWordIds: number[];
  /** Earlier words mixed in for spaced practice. */
  reviewWordIds?: number[];
  /** CourseSentence ids used for build / fill-blank exercises. */
  sentenceIds?: string[];
  /** Devanagari letters taught (script lessons). */
  letters?: string[];
  /** Short note from Aama shown before the lesson starts. */
  tip?: string;
  /** Set true once a native speaker has checked this lesson's content. */
  reviewed: boolean;
}

export interface Unit {
  id: string;
  title: string;
  /** Unit title in Devanagari. */
  titleNe: string;
  description: string;
  emoji: string;
  color: string;
  lessons: Lesson[];
}

export interface CourseSentence {
  id: string;
  english: string;
  /** Nepali tokens in correct order. */
  tokens: string[];
  /** Romanization of each token (same length as tokens). */
  romanTokens: string[];
  /** Wrong tokens mixed into the word bank. */
  distractors: string[];
  /** Vocab ids this sentence practises (fed to SRS). */
  wordIds: number[];
  /** Optional fill-in-the-blank variant: which token is blanked and the choices. */
  blank?: { index: number; options: string[] };
  reviewed: boolean;
}

export interface ScriptLetter {
  char: string;
  roman: string;
  /** A vocab word that contains the letter, for context. */
  exampleWordId?: number;
}

export type TtsLang = 'ne-NP' | 'en-US';

export interface McqOption {
  id: string;
  label: string;
  /** Secondary line (e.g. romanization under Devanagari). */
  sub?: string;
}

interface BaseExercise {
  /** Unique within a lesson run (requeued copies get a suffix). */
  key: string;
  /** Vocab ids whose SRS state this exercise affects. */
  wordIds: number[];
}

export interface IntroExercise extends BaseExercise {
  type: 'intro';
  word: Word;
}

export interface McqExercise extends BaseExercise {
  type: 'mcq';
  instruction: string;
  prompt: string;
  promptSub?: string;
  /** Word whose picture is shown above the prompt (see components/WordArt). */
  art?: { id: number; english: string; category: string };
  tts?: { text: string; lang: TtsLang };
  options: McqOption[];
  answerId: string;
  /** Shown in the feedback banner when wrong. */
  answerText: string;
}

export interface MatchExercise extends BaseExercise {
  type: 'match';
  pairs: { id: string; left: string; right: string; rightSub?: string }[];
}

export interface ListenTypeExercise extends BaseExercise {
  type: 'listenType';
  word: Word;
}

export interface BuildExercise extends BaseExercise {
  type: 'build';
  sentence: CourseSentence;
  /** Shuffled sentence tokens + distractors for the word bank. */
  bankTokens: { token: string; roman?: string }[];
}

export interface FillBlankExercise extends BaseExercise {
  type: 'fillBlank';
  sentence: CourseSentence;
  options: string[];
}

export type Exercise =
  | IntroExercise
  | McqExercise
  | MatchExercise
  | ListenTypeExercise
  | BuildExercise
  | FillBlankExercise;

export function isGraded(ex: Exercise): boolean {
  return ex.type !== 'intro';
}
