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
        tip: '"Tapailai kasto chha?" is the polite, everyday "How are you?". With friends, a quick "Ke chha?" is enough.',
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
  {
    id: 'u6', title: 'Time & days', titleNe: 'समय र बार', emoji: '🗓️', color: '#B45309',
    description: 'Today, tomorrow, morning, night — and the days of the week.',
    lessons: [
      {
        id: 'u6-l1', title: 'Today & tomorrow', kind: 'words',
        newWordIds: [88, 89, 90, 95], reviewWordIds: [143],
        sentenceIds: ['u6-s1'],
        tip: 'Bholi (भोलि) is tomorrow and hijo (हिजो) is yesterday. Aaja (आज) is today — you will hear it constantly.',
        reviewed: false,
      },
      {
        id: 'u6-l2', title: 'Parts of the day', kind: 'words',
        newWordIds: [91, 92, 93, 94], reviewWordIds: [89, 328],
        sentenceIds: ['u6-s2'],
        tip: 'Nepali days flow bihaan (morning) → diuanso (afternoon) → saanjh (evening) → raat (night).',
        reviewed: false,
      },
      {
        id: 'u6-l3', title: 'Letters: त थ द', kind: 'script',
        newWordIds: [], reviewWordIds: [105, 260, 290],
        letters: ['त', 'थ', 'द'],
        tip: 'त (ta) is soft, with the tongue touching your teeth. थ (tha) is the same sound with a puff of air.',
        reviewed: false,
      },
      {
        id: 'u6-l4', title: 'Sunday to Wednesday', kind: 'words',
        newWordIds: [81, 82, 83, 84], reviewWordIds: [88],
        sentenceIds: ['u6-s4'],
        tip: 'Every day ends in -bar (बार), like "-day" in English. Sombar = Monday, the day of the moon (som).',
        reviewed: false,
      },
      {
        id: 'u6-l5', title: 'Thursday to Saturday', kind: 'words',
        newWordIds: [85, 86, 87, 297], reviewWordIds: [81, 89],
        sentenceIds: ['u6-s3'],
        tip: 'Shanibar (Saturday) is the weekly holiday in Nepal — schools and offices close, so plan around it!',
        reviewed: false,
      },
      {
        id: 'u6-l6', title: 'Unit 6 review', kind: 'review',
        newWordIds: [], reviewWordIds: [81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 297],
        sentenceIds: ['u6-s1', 'u6-s2', 'u6-s3', 'u6-s4'],
        reviewed: false,
      },
    ],
  },
  {
    id: 'u7', title: 'Getting around', titleNe: 'घुमफिर', emoji: '🚌', color: '#0369A1',
    description: 'Ask the way, take a bus or taxi, and find places in town.',
    lessons: [
      {
        id: 'u7-l1', title: 'Here & there', kind: 'words',
        newWordIds: [76, 77, 80, 283], reviewWordIds: [145],
        sentenceIds: ['u7-s1'],
        tip: 'Add -baata (बाट) to mean "from": yahaa (here) → yahaabaata (from here).',
        reviewed: false,
      },
      {
        id: 'u7-l2', title: 'Left & right', kind: 'words',
        newWordIds: [73, 74, 75, 220], reviewWordIds: [76, 77],
        sentenceIds: ['u7-s2'],
        tip: 'Bayaa (left) and daayaa (right) sound alike — the first sound is the clue: b for left, d for right.',
        reviewed: false,
      },
      {
        id: 'u7-l3', title: 'Letters: ब भ र', kind: 'script',
        newWordIds: [], reviewWordIds: [217, 89, 36],
        letters: ['ब', 'भ', 'र'],
        tip: 'ब (ba) and भ (bha) differ only by a puff of air. र (ra) is a light, tapped r.',
        reviewed: false,
      },
      {
        id: 'u7-l4', title: 'Bus & taxi', kind: 'words',
        newWordIds: [217, 218, 221, 229], reviewWordIds: [145, 149],
        sentenceIds: ['u7-s3', 'u7-s4'],
        tip: 'Agree on the taxi fare before you get in: "Kati ho?" (How much is it?) is all you need.',
        reviewed: false,
      },
      {
        id: 'u7-l5', title: 'Places in town', kind: 'words',
        newWordIds: [115, 118, 119, 313], reviewWordIds: [80, 283],
        sentenceIds: ['u7-s5'],
        tip: 'Walk clockwise around a mandir (temple) or stupa — it is the respectful direction.',
        reviewed: false,
      },
      {
        id: 'u7-l6', title: 'Unit 7 review', kind: 'review',
        newWordIds: [], reviewWordIds: [73, 74, 75, 76, 77, 80, 115, 118, 119, 217, 218, 220, 221, 229, 283, 313],
        sentenceIds: ['u7-s1', 'u7-s2', 'u7-s3', 'u7-s4', 'u7-s5'],
        reviewed: false,
      },
    ],
  },
  {
    id: 'u8', title: 'Body & health', titleNe: 'शरीर र स्वास्थ्य', emoji: '🩺', color: '#BE185D',
    description: 'Name body parts, say what hurts, and visit the doctor.',
    lessons: [
      {
        id: 'u8-l1', title: 'Head & face', kind: 'words',
        newWordIds: [153, 154, 155, 156],
        tip: 'Taauko (टाउको) is head. Touching someone\'s head is impolite in Nepal — it is the most respected part of the body.',
        reviewed: false,
      },
      {
        id: 'u8-l2', title: 'Hands & feet', kind: 'words',
        newWordIds: [157, 158, 159, 161], reviewWordIds: [153, 154],
        sentenceIds: ['u8-s1'],
        tip: 'Pointing your feet at people or stepping over them is rude. Eat and give things with your right haat (hand).',
        reviewed: false,
      },
      {
        id: 'u8-l3', title: 'Letters: स ह ल', kind: 'script',
        newWordIds: [], reviewWordIds: [99, 158, 138],
        letters: ['स', 'ह', 'ल'],
        tip: 'स is "sa", ह is "ha" and ल is "la" — three easy ones that sound just like English.',
        reviewed: false,
      },
      {
        id: 'u8-l4', title: 'At the doctor', kind: 'words',
        newWordIds: [245, 246, 248, 249], reviewWordIds: [161, 153],
        sentenceIds: ['u8-s2', 'u8-s3'],
        tip: 'To say you have something, Nepali often uses malaai (to me): "Malaai jwaro aayo" = "A fever came to me".',
        reviewed: false,
      },
      {
        id: 'u8-l5', title: 'Feeling unwell', kind: 'words',
        newWordIds: [251, 252, 253, 254], reviewWordIds: [245, 246],
        sentenceIds: ['u8-s4'],
        tip: 'Dukhai (दुखाइ) means pain. Put a body part before it: taauko dukhai = headache, pet dukhai = stomachache.',
        reviewed: false,
      },
      {
        id: 'u8-l6', title: 'Unit 8 review', kind: 'review',
        newWordIds: [], reviewWordIds: [153, 154, 155, 156, 157, 158, 159, 161, 245, 246, 248, 249, 251, 252, 253, 254],
        sentenceIds: ['u8-s1', 'u8-s2', 'u8-s3', 'u8-s4'],
        reviewed: false,
      },
    ],
  },
  {
    id: 'u9', title: 'Weather & colors', titleNe: 'मौसम र रङ', emoji: '🌦️', color: '#4D7C0F',
    description: 'Talk about rain, sun and cold — and describe things by color.',
    lessons: [
      {
        id: 'u9-l1', title: 'Colors', kind: 'words',
        newWordIds: [36, 37, 38, 39],
        tip: 'Most Nepali colors end in -o: rato, nilo, hariyo, pahenlo. Red (rato) is the color of weddings and Dashain tika.',
        reviewed: false,
      },
      {
        id: 'u9-l2', title: 'More colors', kind: 'words',
        newWordIds: [40, 41, 44, 45], reviewWordIds: [36, 37],
        sentenceIds: ['u9-s1'],
        tip: 'Put the color before the thing, like English: seto ghar = white house.',
        reviewed: false,
      },
      {
        id: 'u9-l3', title: 'Letters: ज च छ', kind: 'script',
        newWordIds: [], reviewWordIds: [211, 106, 213],
        letters: ['ज', 'च', 'छ'],
        tip: 'च (cha) is like "ch" in "church" and छ (chha) adds a puff of air. You already know छ from "chha" (is)!',
        reviewed: false,
      },
      {
        id: 'u9-l4', title: "What's the weather?", kind: 'words',
        newWordIds: [203, 204, 206, 208], reviewWordIds: [88, 102],
        sentenceIds: ['u9-s2', 'u9-s3'],
        tip: 'In everyday speech people say "paani paryo" (water fell) for rain, more than barsha.',
        reviewed: false,
      },
      {
        id: 'u9-l5', title: 'Hot & cold', kind: 'words',
        newWordIds: [211, 212, 105, 106], reviewWordIds: [204, 206],
        sentenceIds: ['u9-s4'],
        tip: 'Jaado and garmi are cold and hot WEATHER. For things like tea or water, use taato (hot) and chiso (cold).',
        reviewed: false,
      },
      {
        id: 'u9-l6', title: 'Unit 9 review', kind: 'review',
        newWordIds: [], reviewWordIds: [36, 37, 38, 39, 40, 41, 44, 45, 105, 106, 203, 204, 206, 208, 211, 212],
        sentenceIds: ['u9-s1', 'u9-s2', 'u9-s3', 'u9-s4'],
        reviewed: false,
      },
    ],
  },
  {
    id: 'u10', title: 'Feelings & doing', titleNe: 'भावना र काम', emoji: '💬', color: '#E11D48',
    description: 'Say how you feel, and use everyday verbs: eat, drink, go, come.',
    lessons: [
      {
        id: 'u10-l1', title: 'How do you feel?', kind: 'words',
        newWordIds: [100, 101, 260, 261], reviewWordIds: [9, 10],
        sentenceIds: ['u10-s1'],
        tip: 'Feelings often end in -eko: thakeko (tired), bhokaeko (hungry). "Ma thakeko chhu" = I am tired.',
        reviewed: false,
      },
      {
        id: 'u10-l2', title: 'Hungry & thirsty', kind: 'words',
        newWordIds: [262, 259, 263, 267], reviewWordIds: [261, 260],
        sentenceIds: ['u10-s2', 'u10-s3'],
        tip: 'The most natural way to say you are hungry: "Malaai bhok laagyo" — literally "hunger struck me".',
        reviewed: false,
      },
      {
        id: 'u10-l3', title: 'Letters: ट ठ ड', kind: 'script',
        newWordIds: [], reviewWordIds: [153, 98, 245],
        letters: ['ट', 'ठ', 'ड'],
        tip: 'ट ठ ड are said with the tongue curled back to the roof of your mouth. Compare ट (ta) with त (ta) from Unit 6.',
        reviewed: false,
      },
      {
        id: 'u10-l4', title: 'Eat, drink, go, come', kind: 'words',
        newWordIds: [123, 124, 125, 126], reviewWordIds: [328, 113],
        sentenceIds: ['u10-s4', 'u10-s5'],
        tip: 'Dictionary verbs end in -nu: khaanu (to eat). For "I eat" swap -nu for -chhu: ma khaanchhu.',
        reviewed: false,
      },
      {
        id: 'u10-l5', title: 'Speak & understand', kind: 'words',
        newWordIds: [128, 327, 130, 326], reviewWordIds: [125, 126],
        sentenceIds: ['u10-s6', 'u10-s7', 'u10-s8'],
        tip: '"Bistaarai bolnuhos" (please speak slowly) is the most useful phrase for a learner. Use it freely!',
        reviewed: false,
      },
      {
        id: 'u10-l6', title: 'Unit 10 review', kind: 'review',
        newWordIds: [], reviewWordIds: [100, 101, 123, 124, 125, 126, 128, 130, 259, 260, 261, 262, 263, 267, 326, 327],
        sentenceIds: ['u10-s1', 'u10-s2', 'u10-s3', 'u10-s4', 'u10-s5', 'u10-s6', 'u10-s7', 'u10-s8'],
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
