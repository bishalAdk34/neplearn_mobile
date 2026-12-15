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

  // Unit 6: Time & days
  {
    id: 'u6-s1', english: 'What day is it today?',
    tokens: ['आज', 'के', 'बार', 'हो?'],
    romanTokens: ['Aaja', 'ke', 'baar', 'ho?'],
    distractors: ['को'], wordIds: [88, 143],
    blank: { index: 0, options: ['आज', 'भोलि', 'हिजो'] }, reviewed: false,
  },
  {
    id: 'u6-s2', english: 'I will go tomorrow morning.',
    tokens: ['म', 'भोलि', 'बिहान', 'जान्छु'],
    romanTokens: ['Ma', 'bholi', 'bihaan', 'jaanchhu'],
    distractors: ['हिजो'], wordIds: [328, 89, 91],
    blank: { index: 2, options: ['बिहान', 'साँझ', 'राति'] }, reviewed: false,
  },
  {
    id: 'u6-s3', english: 'Tomorrow is Saturday.',
    tokens: ['भोलि', 'शनिबार', 'हो'],
    romanTokens: ['Bholi', 'Shanibaar', 'ho'],
    distractors: ['आज'], wordIds: [89, 87],
    blank: { index: 1, options: ['शनिबार', 'आइतबार', 'सोमबार'] }, reviewed: false,
  },
  {
    id: 'u6-s4', english: 'Today is Sunday.',
    tokens: ['आज', 'आइतबार', 'हो'],
    romanTokens: ['Aaja', 'Aaitabaar', 'ho'],
    distractors: ['भोलि'], wordIds: [88, 81], reviewed: false,
  },

  // Unit 7: Getting around
  {
    id: 'u7-s1', english: 'Is it far from here?',
    tokens: ['यहाँबाट', 'टाढा', 'छ?'],
    romanTokens: ['Yahaabaata', 'taadhaa', 'chha?'],
    distractors: ['त्यहाँ'], wordIds: [76, 283],
    blank: { index: 1, options: ['टाढा', 'नजिक', 'माथि'] }, reviewed: false,
  },
  {
    id: 'u7-s2', english: 'Go straight, then turn left.',
    tokens: ['सिधा', 'जानुहोस्,', 'अनि', 'बायाँ', 'मोड्नुहोस्'],
    romanTokens: ['Sidhaa', 'jaanuhos,', 'ani', 'baayaa', 'modnuhos'],
    distractors: ['दायाँ'], wordIds: [75, 73, 125],
    blank: { index: 3, options: ['बायाँ', 'दायाँ', 'माथि'] }, reviewed: false,
  },
  {
    id: 'u7-s3', english: 'Where is the bus stop?',
    tokens: ['बस', 'बिसौनी', 'कहाँ', 'छ?'],
    romanTokens: ['Bus', 'bisauni', 'kahaa', 'chha?'],
    distractors: ['को'], wordIds: [229, 145],
    blank: { index: 2, options: ['कहाँ', 'के', 'को'] }, reviewed: false,
  },
  {
    id: 'u7-s4', english: 'How much is the ticket?',
    tokens: ['टिकट', 'कति', 'हो?'],
    romanTokens: ['Tikat', 'kati', 'ho?'],
    distractors: ['कहाँ'], wordIds: [221, 149], reviewed: false,
  },
  {
    id: 'u7-s5', english: 'The market is near.',
    tokens: ['बजार', 'नजिक', 'छ'],
    romanTokens: ['Bajaar', 'najik', 'chha'],
    distractors: ['टाढा'], wordIds: [115, 80],
    blank: { index: 0, options: ['बजार', 'मन्दिर', 'होटल'] }, reviewed: false,
  },

  // Unit 8: Body & health
  {
    id: 'u8-s1', english: 'My stomach hurts.',
    tokens: ['मेरो', 'पेट', 'दुख्छ'],
    romanTokens: ['Mero', 'pet', 'dukhchha'],
    distractors: ['तपाईंको'], wordIds: [332, 161],
    blank: { index: 1, options: ['पेट', 'टाउको', 'हात'] }, reviewed: false,
  },
  {
    id: 'u8-s2', english: 'I am sick.',
    tokens: ['म', 'बिरामी', 'छु'],
    romanTokens: ['Ma', 'biraami', 'chhu'],
    distractors: ['छ'], wordIds: [328, 249],
    blank: { index: 1, options: ['बिरामी', 'खुशी', 'डाक्टर'] }, reviewed: false,
  },
  {
    id: 'u8-s3', english: 'I have a fever.',
    tokens: ['मलाई', 'ज्वरो', 'आयो'],
    romanTokens: ['Malaai', 'jwaro', 'aayo'],
    distractors: ['म'], wordIds: [248], reviewed: false,
  },
  {
    id: 'u8-s4', english: 'Where is the pharmacy?',
    tokens: ['फार्मेसी', 'कहाँ', 'छ?'],
    romanTokens: ['Phaarmesi', 'kahaa', 'chha?'],
    distractors: ['के'], wordIds: [251, 145],
    blank: { index: 0, options: ['फार्मेसी', 'अस्पताल', 'बजार'] }, reviewed: false,
  },

  // Unit 9: Weather & colors
  {
    id: 'u9-s1', english: 'This is red.',
    tokens: ['यो', 'रातो', 'हो'],
    romanTokens: ['Yo', 'raato', 'ho'],
    distractors: ['को'], wordIds: [335, 36],
    blank: { index: 1, options: ['रातो', 'निलो', 'कालो'] }, reviewed: false,
  },
  {
    id: 'u9-s2', english: 'The weather is good today.',
    tokens: ['आज', 'मौसम', 'राम्रो', 'छ'],
    romanTokens: ['Aaja', 'mausam', 'raamro', 'chha'],
    distractors: ['भोलि'], wordIds: [88, 203, 102],
    blank: { index: 2, options: ['राम्रो', 'नराम्रो', 'सानो'] }, reviewed: false,
  },
  {
    id: 'u9-s3', english: 'It is raining.',
    tokens: ['पानी', 'परिरहेको', 'छ'],
    romanTokens: ['Paani', 'pariraheko', 'chha'],
    distractors: ['घाम'], wordIds: [58, 204], reviewed: false,
  },
  {
    id: 'u9-s4', english: 'It is very cold today.',
    tokens: ['आज', 'धेरै', 'जाडो', 'छ'],
    romanTokens: ['Aaja', 'dherai', 'jaado', 'chha'],
    distractors: ['तातो'], wordIds: [88, 211],
    blank: { index: 2, options: ['जाडो', 'गर्मी', 'घाम'] }, reviewed: false,
  },

  // Unit 10: Feelings & doing
  {
    id: 'u10-s1', english: 'I am tired.',
    tokens: ['म', 'थाकेको', 'छु'],
    romanTokens: ['Ma', 'thaakeko', 'chhu'],
    distractors: ['छ'], wordIds: [328, 260],
    blank: { index: 1, options: ['थाकेको', 'खुशी', 'दुःखी'] }, reviewed: false,
  },
  {
    id: 'u10-s2', english: 'I am hungry.',
    tokens: ['मलाई', 'भोक', 'लाग्यो'],
    romanTokens: ['Malaai', 'bhok', 'laagyo'],
    distractors: ['म'], wordIds: [261], reviewed: false,
  },
  {
    id: 'u10-s3', english: 'I am thirsty.',
    tokens: ['मलाई', 'तिर्खा', 'लाग्यो'],
    romanTokens: ['Malaai', 'tirkhaa', 'laagyo'],
    distractors: ['छु'], wordIds: [262],
    blank: { index: 1, options: ['तिर्खा', 'भोक', 'जाडो'] }, reviewed: false,
  },
  {
    id: 'u10-s4', english: 'I drink water.',
    tokens: ['म', 'पानी', 'पिउँछु'],
    romanTokens: ['Ma', 'paani', 'piunchhu'],
    distractors: ['खान्छु'], wordIds: [328, 58, 124],
    blank: { index: 2, options: ['पिउँछु', 'खान्छु', 'जान्छु'] }, reviewed: false,
  },
  {
    id: 'u10-s5', english: 'I am going home.',
    tokens: ['म', 'घर', 'जाँदैछु'],
    romanTokens: ['Ma', 'ghar', 'jaadaichhu'],
    distractors: ['आउँछु'], wordIds: [328, 113, 125], reviewed: false,
  },
  {
    id: 'u10-s6', english: "I didn't understand.",
    tokens: ['मैले', 'बुझिनँ'],
    romanTokens: ['Maile', 'bujhina'],
    distractors: ['म'], wordIds: [327], reviewed: false,
  },
  {
    id: 'u10-s7', english: 'Please speak slowly.',
    tokens: ['बिस्तारै', 'बोल्नुहोस्'],
    romanTokens: ['Bistaarai', 'bolnuhos'],
    distractors: ['छिटो'], wordIds: [110, 128],
    blank: { index: 0, options: ['बिस्तारै', 'छिटो', 'धेरै'] }, reviewed: false,
  },
  {
    id: 'u10-s8', english: 'Please wait a moment.',
    tokens: ['एकछिन', 'पर्खनुहोस्'],
    romanTokens: ['Ekchhin', 'parkhanuhos'],
    distractors: ['बोल्नुहोस्'], wordIds: [326], reviewed: false,
  },
];

const byId = new Map(courseSentences.map(s => [s.id, s]));

export function getSentence(id: string): CourseSentence | undefined {
  return byId.get(id);
}
