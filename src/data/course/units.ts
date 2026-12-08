import type { Lesson, Unit } from './types';

// The guided course, in order. Lesson ids are persisted as progress keys —
// never rename or reuse them. Add new lessons/units by appending.

export const units: Unit[] = [
  {
    id: 'u1', title: 'Namaste', titleNe: 'नमस्ते', emoji: '🙏', color: '#800816',
    description: 'Greet people, say yes/no, thank you and sorry.',
    lessons: [
      {
        id: 'u1-l1', title: 'Hello & thanks', kind: 'words',
        newWordIds: [1, 3, 5, 6],
        tip: 'Namaste (नमस्ते) works for hello AND goodbye. Press your palms together and bow slightly — it shows respect.',
        reviewed: false,
      },
      {
        id: 'u1-l2', title: 'How are you?', kind: 'words',
        newWordIds: [9, 10, 15, 2], reviewWordIds: [1, 3],
        sentenceIds: ['u1-s1', 'u1-s2', 'u1-s4'],
        tip: '"Tapai kasto hunuhunchha?" is the polite "How are you?". With friends, a quick "Ke chha?" is enough.',
        reviewed: false,
      },
      {
        id: 'u1-l3', title: 'Letters: अ आ इ ई', kind: 'script',
        newWordIds: [], reviewWordIds: [46, 65],
        letters: ['अ', 'आ', 'इ', 'ई'],
        tip: 'Nepali is written in Devanagari. Each letter has one sound. Start with four vowels: a, aa, i, ii.',
        reviewed: false,
      },
      {
        id: 'u1-l4', title: 'Polite words', kind: 'words',
        newWordIds: [4, 7, 14, 13], reviewWordIds: [6, 3],
        sentenceIds: ['u1-s3'],
        tip: 'Sunnuhos (सुन्नुहोस्) literally means "please listen" — it is how you get someone\'s attention politely.',
        reviewed: false,
      },
      {
        id: 'u1-l5', title: 'Unit 1 review', kind: 'review',
        newWordIds: [], reviewWordIds: [1, 2, 3, 4, 5, 6, 7, 9, 10, 13, 14, 15],
        sentenceIds: ['u1-s1', 'u1-s2', 'u1-s3', 'u1-s4'],
        reviewed: false,
      },
    ],
  },
  {
    id: 'u2', title: 'Family', titleNe: 'परिवार', emoji: '👨‍👩‍👧', color: '#0F766E',
    description: 'Aama, buba, didi, dai — and calling strangers family.',
    lessons: [
      {
        id: 'u2-l1', title: 'Parents', kind: 'words',
        newWordIds: [46, 47, 57, 50], reviewWordIds: [1],
        tip: 'In Nepal you call an older woman "aama" or "didi" and an older man "dai" or "buba" — even strangers. It is warm, not odd!',
        reviewed: false,
      },
      {
        id: 'u2-l2', title: 'Brothers & sisters', kind: 'words',
        newWordIds: [336, 337, 338, 339],
        sentenceIds: ['u2-s3'],
        tip: 'Nepali has no single word for "brother": dai is OLDER, bhai is YOUNGER. Same for sisters: didi (older), bahini (younger).',
        reviewed: false,
      },
      {
        id: 'u2-l3', title: 'Letters: क ख ग', kind: 'script',
        newWordIds: [], reviewWordIds: [300, 309, 306],
        letters: ['क', 'ख', 'ग'],
        tip: 'Consonants carry a built-in "a" sound: क is "ka", not just "k". ख is the breathy version: "kha".',
        reviewed: false,
      },
      {
        id: 'u2-l4', title: 'My family', kind: 'words',
        newWordIds: [332, 335, 53, 54], reviewWordIds: [46, 337, 57],
        sentenceIds: ['u2-s1', 'u2-s2', 'u2-s4'],
        tip: 'For elders use "hunuhunchha" (respectful "is"): "Yo mero aama hunuhunchha." For a younger sibling plain "ho" is fine.',
        reviewed: false,
      },
      {
        id: 'u2-l5', title: 'Unit 2 review', kind: 'review',
        newWordIds: [], reviewWordIds: [46, 47, 50, 53, 54, 57, 332, 335, 336, 337, 338, 339],
        sentenceIds: ['u2-s1', 'u2-s2', 'u2-s3', 'u2-s4'],
        reviewed: false,
      },
    ],
  },
  {
    id: 'u3', title: 'Food', titleNe: 'खाना', emoji: '🍛', color: '#C2410C',
    description: 'Dal bhat, chiya, momo — and asking for what you want.',
    lessons: [
      {
        id: 'u3-l1', title: 'Dal bhat', kind: 'words',
        newWordIds: [341, 59, 71, 61, 58],
        tip: 'Dal bhat — rice, lentil soup and vegetable curry — is eaten twice a day in most homes. Refills are usually free!',
        reviewed: false,
      },
      {
        id: 'u3-l2', title: 'Tea time', kind: 'words',
        newWordIds: [67, 66, 69, 70], reviewWordIds: [58],
        tip: 'Chiya is milky, sweet tea. Saying no to a cup can seem cold — accept at least a little.',
        reviewed: false,
      },
      {
        id: 'u3-l3', title: 'Letters: म न प', kind: 'script',
        newWordIds: [], reviewWordIds: [70, 68, 58],
        letters: ['म', 'न', 'प'],
        tip: 'You can already read मोमो (momo)! म = ma, and the little mark ो turns it into "mo".',
        reviewed: false,
      },
      {
        id: 'u3-l4', title: 'I want…', kind: 'words',
        newWordIds: [342, 340, 305], reviewWordIds: [67, 341, 4, 70],
        sentenceIds: ['u3-s1', 'u3-s2', 'u3-s3', 'u3-s4'],
        tip: '"Malai ___ chahiyo" = "I want ___" (literally "to me ___ is needed"). Add "kripaya" to be extra polite.',
        reviewed: false,
      },
      {
        id: 'u3-l5', title: 'Unit 3 review', kind: 'review',
        newWordIds: [], reviewWordIds: [58, 59, 61, 66, 67, 69, 70, 71, 305, 340, 341, 342],
        sentenceIds: ['u3-s1', 'u3-s2', 'u3-s3', 'u3-s4'],
        reviewed: false,
      },
    ],
  },
  {
    id: 'u4', title: 'Numbers & shopping', titleNe: 'अङ्क र किनमेल', emoji: '🛍️', color: '#6D28D9',
    description: 'Count to ten, ask prices and bargain at the bazaar.',
    lessons: [
      {
        id: 'u4-l1', title: 'One to five', kind: 'words',
        newWordIds: [16, 17, 18, 19, 20],
        tip: 'Nepali has its own digits too: १ २ ३ ४ ५. You will see them on buses and price tags.',
        reviewed: false,
      },
      {
        id: 'u4-l2', title: 'Six to ten', kind: 'words',
        newWordIds: [21, 22, 23, 24, 25], reviewWordIds: [16, 20],
        tip: '"Chha" means six — but it also means "is". Context tells you which!',
        reviewed: false,
      },
      {
        id: 'u4-l3', title: 'At the shop', kind: 'words',
        newWordIds: [149, 235, 236, 190], reviewWordIds: [335, 20],
        sentenceIds: ['u4-s1', 'u4-s3'],
        tip: 'Call the shopkeeper "sahuji" or simply "dai"/"didi" — it makes bargaining friendlier.',
        reviewed: false,
      },
      {
        id: 'u4-l4', title: 'Bargaining', kind: 'words',
        newWordIds: [232, 233, 244, 231], reviewWordIds: [149, 235],
        sentenceIds: ['u4-s2', 'u4-s4'],
        tip: 'Bargaining is normal in markets but not in fixed-price shops. Smile, and "ali sasto garnuhos" goes a long way.',
        reviewed: false,
      },
      {
        id: 'u4-l5', title: 'Unit 4 review', kind: 'review',
        newWordIds: [], reviewWordIds: [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 149, 190, 231, 232, 233, 235, 236, 244],
        sentenceIds: ['u4-s1', 'u4-s2', 'u4-s3', 'u4-s4'],
        reviewed: false,
      },
    ],
  },
  {
    id: 'u5', title: 'Respect', titleNe: 'आदर', emoji: '🙇', color: '#1D4ED8',
    description: 'Three ways to say "you" — and when to use each.',
    lessons: [
      {
        id: 'u5-l1', title: 'Three "you"s', kind: 'words',
        newWordIds: [328, 330, 329, 331],
        tip: 'Tapai = respectful (elders, strangers). Timi = friends and equals. Ta = very close or children — using it with a stranger is rude. When unsure, say tapai.',
        reviewed: false,
      },
      {
        id: 'u5-l2', title: "What's your name?", kind: 'words',
        newWordIds: [334, 333, 143], reviewWordIds: [332, 330],
        sentenceIds: ['u5-s1', 'u5-s2'],
        tip: 'Adding -ko makes a possessive: tapai → tapaiko (your). Mero (my) is irregular.',
        reviewed: false,
      },
      {
        id: 'u5-l3', title: 'Question words', kind: 'words',
        newWordIds: [144, 145, 148], reviewWordIds: [335, 143],
        sentenceIds: ['u5-s3', 'u5-s4'],
        tip: 'Ke (what) and ko (who) sound close — listen for the vowel.',
        reviewed: false,
      },
      {
        id: 'u5-l4', title: 'Unit 5 review', kind: 'review',
        newWordIds: [], reviewWordIds: [143, 144, 145, 148, 328, 329, 330, 331, 333, 334],
        sentenceIds: ['u5-s1', 'u5-s2', 'u5-s3', 'u5-s4'],
        reviewed: false,
      },
    ],
  },
];

/** All lessons in course order. */
export const allLessons: Lesson[] = units.flatMap(u => u.lessons);

const lessonIndex = new Map(allLessons.map((l, i) => [l.id, i]));

export function getLessonIndex(id: string): number {
  return lessonIndex.get(id) ?? -1;
}

export function getLesson(id: string): Lesson | undefined {
  const i = lessonIndex.get(id);
  return i === undefined ? undefined : allLessons[i];
}

export function getUnitForLesson(id: string): Unit | undefined {
  return units.find(u => u.lessons.some(l => l.id === id));
}
