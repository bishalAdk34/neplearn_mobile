import type { CourseSentence } from './types';

// Drafted course sentences. `reviewed: false` until a native speaker checks them.
export const courseSentences: CourseSentence[] = [
  // Unit 1: Namaste
  {
    id: 'u1-s1', english: 'Hello, how are you?',
    tokens: ['नमस्ते', 'तपाईं', 'कस्तो', 'हुनुहुन्छ?'],
    romanTokens: ['Namaste', 'tapai', 'kasto', 'hunuhunchha?'],
    distractors: ['होइन'], wordIds: [1, 9], reviewed: false,
  },
  {
    id: 'u1-s2', english: 'I am fine, thank you.',
    tokens: ['म', 'ठीक', 'छु,', 'धन्यवाद'],
    romanTokens: ['Ma', 'thik', 'chhu,', 'dhanyabad'],
    distractors: ['हो'], wordIds: [10, 3],
    blank: { index: 3, options: ['धन्यवाद', 'नमस्ते', 'होइन'] }, reviewed: false,
  },
  {
    id: 'u1-s3', english: 'No, sorry.',
    tokens: ['होइन,', 'माफ', 'गर्नुहोस्'],
    romanTokens: ['Hoina,', 'maaf', 'garnuhos'],
    distractors: ['हो,'], wordIds: [6, 7],
    blank: { index: 0, options: ['होइन,', 'हो,', 'नमस्ते,'] }, reviewed: false,
  },
  {
    id: 'u1-s4', english: 'See you again!',
    tokens: ['फेरि', 'भेटौंला'],
    romanTokens: ['Pheri', 'bhetaunla'],
    distractors: ['नमस्ते'], wordIds: [2], reviewed: false,
  },

  // Unit 2: Family
  {
    id: 'u2-s1', english: 'This is my mother.',
    tokens: ['यो', 'मेरो', 'आमा', 'हुनुहुन्छ'],
    romanTokens: ['Yo', 'mero', 'aama', 'hunuhunchha'],
    distractors: ['तिमी'], wordIds: [335, 332, 46],
    blank: { index: 2, options: ['आमा', 'बुबा', 'छोरी'] }, reviewed: false,
  },
  {
    id: 'u2-s2', english: 'This is my younger brother.',
    tokens: ['यो', 'मेरो', 'भाइ', 'हो'],
    romanTokens: ['Yo', 'mero', 'bhai', 'ho'],
    distractors: ['दिदी'], wordIds: [335, 332, 337],
    blank: { index: 2, options: ['भाइ', 'बहिनी', 'दाइ'] }, reviewed: false,
  },
  {
    id: 'u2-s3', english: 'Namaste, elder sister!',
    tokens: ['नमस्ते', 'दिदी'],
    romanTokens: ['Namaste', 'didi'],
    distractors: ['भाइ'], wordIds: [1, 338], reviewed: false,
  },
  {
    id: 'u2-s4', english: 'My family',
    tokens: ['मेरो', 'परिवार'],
    romanTokens: ['Mero', 'parivar'],
    distractors: ['तपाईंको'], wordIds: [332, 57], reviewed: false,
  },

  // Unit 3: Food
  {
    id: 'u3-s1', english: 'I want tea.',
    tokens: ['मलाई', 'चिया', 'चाहियो'],
    romanTokens: ['Malai', 'chiya', 'chahiyo'],
    distractors: ['दूध'], wordIds: [67, 342],
    blank: { index: 1, options: ['चिया', 'नुन', 'भात'] }, reviewed: false,
  },
  {
    id: 'u3-s2', english: 'The dal bhat is delicious.',
    tokens: ['दाल', 'भात', 'मीठो', 'छ'],
    romanTokens: ['Daal', 'bhaat', 'mitho', 'chha'],
    distractors: ['चिसो'], wordIds: [341, 340],
    blank: { index: 2, options: ['मीठो', 'चिसो', 'सानो'] }, reviewed: false,
  },
  {
    id: 'u3-s3', english: 'Please give (me) water.',
    tokens: ['कृपया', 'पानी', 'दिनुहोस्'],
    romanTokens: ['Kripaya', 'pani', 'dinuhos'],
    distractors: ['चिया'], wordIds: [4, 58, 137], reviewed: false,
  },
  {
    id: 'u3-s4', english: 'The momo is spicy.',
    tokens: ['मोमो', 'पिरो', 'छ'],
    romanTokens: ['Momo', 'piro', 'chha'],
    distractors: ['गुलियो'], wordIds: [70, 305],
    blank: { index: 1, options: ['पिरो', 'गुलियो', 'ठूलो'] }, reviewed: false,
  },

  // Unit 4: Numbers & shopping
  {
    id: 'u4-s1', english: 'How much is this?',
    tokens: ['यो', 'कति', 'हो?'],
    romanTokens: ['Yo', 'kati', 'ho?'],
    distractors: ['को'], wordIds: [335, 149],
    blank: { index: 1, options: ['कति', 'को', 'कहाँ'] }, reviewed: false,
  },
  {
    id: 'u4-s2', english: "It's too expensive!",
    tokens: ['धेरै', 'महँगो', 'भयो'],
    romanTokens: ['Dherai', 'mahango', 'bhayo'],
    distractors: ['सस्तो'], wordIds: [233],
    blank: { index: 1, options: ['महँगो', 'सस्तो', 'मीठो'] }, reviewed: false,
  },
  {
    id: 'u4-s3', english: 'Five hundred rupees.',
    tokens: ['पाँच', 'सय', 'रुपैयाँ'],
    romanTokens: ['Paanch', 'saya', 'rupaiyaa'],
    distractors: ['दस'], wordIds: [20, 190, 235],
    blank: { index: 0, options: ['पाँच', 'तीन', 'दस'] }, reviewed: false,
  },
  {
    id: 'u4-s4', english: 'Please make it a little cheaper.',
    tokens: ['अलि', 'सस्तो', 'गर्नुहोस्'],
    romanTokens: ['Ali', 'sasto', 'garnuhos'],
    distractors: ['महँगो'], wordIds: [232], reviewed: false,
  },

  // Unit 5: Respect
  {
    id: 'u5-s1', english: 'What is your name?',
    tokens: ['तपाईंको', 'नाम', 'के', 'हो?'],
    romanTokens: ['Tapaiko', 'naam', 'ke', 'ho?'],
    distractors: ['को'], wordIds: [333, 334, 143],
    blank: { index: 2, options: ['के', 'को', 'कहाँ'] }, reviewed: false,
  },
  {
    id: 'u5-s2', english: 'My name is Sita.',
    tokens: ['मेरो', 'नाम', 'सीता', 'हो'],
    romanTokens: ['Mero', 'naam', 'Sita', 'ho'],
    distractors: ['तपाईंको'], wordIds: [332, 334], reviewed: false,
  },
  {
    id: 'u5-s3', english: 'Where are you going? (respectful)',
    tokens: ['तपाईं', 'कहाँ', 'जाँदै', 'हुनुहुन्छ?'],
    romanTokens: ['Tapai', 'kahaa', 'jaadai', 'hunuhunchha?'],
    distractors: ['तँ'], wordIds: [330, 145],
    blank: { index: 0, options: ['तपाईं', 'तँ', 'म'] }, reviewed: false,
  },
  {
    id: 'u5-s4', english: 'Who is this?',
    tokens: ['यो', 'को', 'हो?'],
    romanTokens: ['Yo', 'ko', 'ho?'],
    distractors: ['के'], wordIds: [335, 144], reviewed: false,
  },
];

const byId = new Map(courseSentences.map(s => [s.id, s]));

export function getSentence(id: string): CourseSentence | undefined {
  return byId.get(id);
}
