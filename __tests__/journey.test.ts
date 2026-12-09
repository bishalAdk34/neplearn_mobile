import { JOURNEY_DAYS, buildJourneySteps } from '../src/data/beginnerJourney';
import { useJourneyStore, nextJourneyDay } from '../src/stores/journey';

beforeEach(() => useJourneyStore.setState({ byUser: {} }));

test('all seven lessons have vocabulary, sentences, listening, recall and conversation with valid answers', () => {
  expect(JOURNEY_DAYS.map(d => d.day)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  for (const day of JOURNEY_DAYS) {
    const steps = buildJourneySteps(day);
    expect(new Set(steps.map(s => s.kind))).toEqual(new Set(['word', 'sentence', 'listen', 'word-recall', 'recall', 'conversation']));
    for (const step of steps) {
      if ('options' in step) {
        expect(step.options.filter(o => o.id === step.item.id)).toHaveLength(1);
        expect(new Set(step.options.map(o => o.id)).size).toBe(step.options.length);
      }
    }
  }
  const finalRecall = buildJourneySteps(JOURNEY_DAYS[6]).filter(s => s.kind === 'recall');
  for (const day of JOURNEY_DAYS.slice(0, 6)) expect(finalRecall.some(s => s.item.id === day.phraseIds[0])).toBe(true);
});

test('locked lessons cannot advance; saved cursors resume and reject duplicate advancement', () => {
  const store = useJourneyStore.getState();
  expect(store.advance('alice', 2, 0)).toBe(false);
  expect(useJourneyStore.getState().byUser.alice).toBeUndefined();
  store.advance('alice', 1, 0);
  store.advance('alice', 1, 0);
  expect(useJourneyStore.getState().byUser.alice.cursors[1]).toBe(1);
  const saved = JSON.parse(JSON.stringify(useJourneyStore.getState().byUser));
  useJourneyStore.setState({ byUser: saved });
  store.advance('alice', 1, 1);
  expect(useJourneyStore.getState().byUser.alice.cursors[1]).toBe(2);
  expect(nextJourneyDay(useJourneyStore.getState().byUser.alice)).toBe(1);
});

test('completion rewards occur once per day, unlock in order, and are isolated by user', () => {
  const store = useJourneyStore.getState();
  for (const day of JOURNEY_DAYS) {
    const steps = buildJourneySteps(day);
    for (let cursor = 0; cursor < steps.length; cursor++) {
      expect(store.advance('__guest__', day.day, cursor)).toBe(cursor === steps.length - 1);
    }
    expect(store.advance('__guest__', day.day, steps.length - 1)).toBe(false);
    expect(nextJourneyDay(useJourneyStore.getState().byUser.__guest__)).toBe(Math.min(day.day + 1, 7));
  }
  expect(useJourneyStore.getState().byUser.__guest__.completed).toHaveLength(7);
  expect(useJourneyStore.getState().byUser.alice).toBeUndefined();
  store.advance('alice', 1, 0);
  expect(useJourneyStore.getState().byUser.alice.completed).toEqual([]);
});
