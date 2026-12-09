import { phrases, type Phrase } from './phrases';
import { vocab, type Word } from './vocab';

export type JourneyDay = {
  day: number;
  title: string;
  outcome: string;
  tip: string;
  wordIds: number[];
  phraseIds: number[];
  conversation: { prompt: string; replyId: number }[];
};

export const JOURNEY_DAYS: JourneyDay[] = [
  { day: 1, title: 'Your first hello', outcome: 'Greet someone and ask how they are.', tip: 'Namaste is a useful greeting. These lessons use respectful forms such as tapai.', wordIds: [1, 2, 3], phraseIds: [12, 13], conversation: [{ prompt: 'You meet a neighbor. Greet them.', replyId: 11 }, { prompt: 'They ask how you are. Say you are fine.', replyId: 13 }] },
  { day: 2, title: 'Keep the conversation going', outcome: 'Ask someone to slow down when you need help.', tip: 'It is okay to ask for repetition. Say these phrases aloud before moving on.', wordIds: [4, 110, 327], phraseIds: [25, 26], conversation: [{ prompt: 'Someone speaks too quickly. Ask them to speak slowly.', replyId: 25 }, { prompt: 'You still did not understand. Tell them.', replyId: 26 }] },
  { day: 3, title: 'Share a meal', outcome: 'Ask for water and appreciate a meal.', tip: 'Dinuhos is a respectful request to give something. Try replacing water with another drink.', wordIds: [58, 59, 67], phraseIds: [34, 33], conversation: [{ prompt: 'At a meal, ask for water.', replyId: 34 }, { prompt: 'Your host asks about the food. Say it is delicious.', replyId: 33 }] },
  { day: 4, title: 'Find your way', outcome: 'Ask where a place is and understand simple directions.', tip: 'Kahaa chha means “where is …?” Listen for the direction before translating.', wordIds: [73, 74, 75], phraseIds: [41, 46], conversation: [{ prompt: 'You need the toilet. Ask where it is.', replyId: 41 }, { prompt: 'A friend asks which way to go. Tell them to go straight.', replyId: 46 }] },
  { day: 5, title: 'Buy something', outcome: 'Ask a price and say what you want to buy.', tip: 'Yo means “this.” Point to an object while practicing the question about its price.', wordIds: [16, 17, 18], phraseIds: [49, 52], conversation: [{ prompt: 'You see something you like. Ask its price.', replyId: 49 }, { prompt: 'You decide to buy it. Tell the seller.', replyId: 52 }] },
  { day: 6, title: 'Make small talk', outcome: 'Talk about the weather and your interest in Nepali.', tip: 'Use a short phrase you know to start a conversation. You do not need a perfect sentence to begin.', wordIds: [88, 203, 102], phraseIds: [65, 67], conversation: [{ prompt: 'Start a conversation about today’s nice weather.', replyId: 65 }, { prompt: 'Tell your new friend that you want to learn Nepali.', replyId: 67 }] },
  { day: 7, title: 'Put it all together', outcome: 'Handle a short encounter from hello to goodbye.', tip: 'Try recalling each reply before looking at the choices. Then practice the whole exchange aloud.', wordIds: [1, 58, 3], phraseIds: [12, 16], conversation: [{ prompt: 'You meet your host again. Ask how they are.', replyId: 12 }, { prompt: 'You sit down for a meal. Ask for water.', replyId: 34 }, { prompt: 'Your host brings water. Thank them.', replyId: 20 }, { prompt: 'You are leaving. Say you will see them again.', replyId: 16 }] },
];

export type JourneyStep =
  | { kind: 'word'; item: Word }
  | { kind: 'sentence'; item: Phrase }
  | { kind: 'listen' | 'recall' | 'conversation'; item: Phrase; prompt: string; options: Phrase[] }
  | { kind: 'word-recall'; item: Word; prompt: string; options: Word[] };

function phrase(id: number): Phrase {
  const item = phrases.find(p => p.id === id);
  if (!item) throw new Error(`Missing journey phrase ${id}`);
  return item;
}

function choices(item: Phrase): Phrase[] {
  const others = phrases.filter(p => p.id !== item.id && p.english !== item.english);
  const selected = [item, ...others.slice((item.id * 3) % (others.length - 2), (item.id * 3) % (others.length - 2) + 2)];
  const offset = item.id % selected.length;
  return [...selected.slice(offset), ...selected.slice(0, offset)];
}

export function buildJourneySteps(day: JourneyDay): JourneyStep[] {
  const sentences = day.phraseIds.map(phrase);
  const review = day.day > 1 ? phrase(JOURNEY_DAYS[day.day - 2].phraseIds[0]) : phrase(11);
  const words = day.wordIds.map(id => {
    const item = vocab.find(w => w.id === id);
    if (!item) throw new Error(`Missing journey word ${id}`);
    return item;
  });
  const reviews = day.day === 7 ? JOURNEY_DAYS.slice(0, 6).map(d => phrase(d.phraseIds[0])) : [review];
  return [
    ...words.map(item => ({ kind: 'word' as const, item })),
    ...sentences.map(item => ({ kind: 'sentence' as const, item })),
    { kind: 'listen', item: sentences[0], prompt: 'Listen, then choose what you heard.', options: choices(sentences[0]) },
    ...words.map(item => ({ kind: 'word-recall' as const, item, prompt: item.english, options: [...words.filter(w => w.id !== item.id), item].sort((a, b) => (a.id % 3) - (b.id % 3)) })),
    ...[...sentences, ...reviews].map(item => ({ kind: 'recall' as const, item, prompt: item.english, options: choices(item) })),
    ...day.conversation.map(turn => {
      const item = phrase(turn.replyId);
      return { kind: 'conversation' as const, item, prompt: turn.prompt, options: choices(item) };
    }),
  ];
}
