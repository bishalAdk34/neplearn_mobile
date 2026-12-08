import { vocab } from '../src/data/vocab';
import { units, allLessons, getLesson } from '../src/data/course/units';
import { courseSentences, getSentence } from '../src/data/course/sentences';
import { getLetter } from '../src/data/course/script';
import { isGraded, type Exercise } from '../src/data/course/types';
import { buildLesson, seededRng, requeue } from '../src/utils/lessonBuilder';
import { useCourseStore } from '../src/stores/course';

const vocabIds = new Set(vocab.map(w => w.id));

describe('course data integrity', () => {
  it('vocab ids are unique', () => {
    expect(vocabIds.size).toBe(vocab.length);
  });

  it('lesson ids are unique', () => {
    const ids = allLessons.map(l => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every referenced word, sentence and letter exists', () => {
    for (const l of allLessons) {
      for (const id of [...l.newWordIds, ...(l.reviewWordIds ?? [])]) {
        expect({ lesson: l.id, id, ok: vocabIds.has(id) }).toEqual({ lesson: l.id, id, ok: true });
      }
      for (const sid of l.sentenceIds ?? []) expect(getSentence(sid)).toBeDefined();
      for (const ch of l.letters ?? []) expect(getLetter(ch)).toBeDefined();
    }
  });

  it('sentences are well-formed', () => {
    const ids = courseSentences.map(s => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of courseSentences) {
      expect(s.romanTokens).toHaveLength(s.tokens.length);
      for (const id of s.wordIds) expect(vocabIds.has(id)).toBe(true);
      for (const d of s.distractors) expect(s.tokens).not.toContain(d);
      if (s.blank) {
        expect(s.blank.index).toBeLessThan(s.tokens.length);
        expect(s.blank.options).toContain(s.tokens[s.blank.index]);
      }
    }
  });

  it('a word is only introduced once across the course', () => {
    const seen = new Map<number, string>();
    for (const l of allLessons) {
      for (const id of l.newWordIds) {
        expect({ id, firstIn: seen.get(id) ?? null }).toEqual({ id, firstIn: null });
        seen.set(id, l.id);
      }
    }
  });

  it('every unit ends with a review lesson', () => {
    for (const u of units) expect(u.lessons[u.lessons.length - 1].kind).toBe('review');
  });
});

describe('buildLesson', () => {
  it.each(allLessons.map(l => [l.id, l] as const))('%s builds a full lesson', (_id, lesson) => {
    const exs = buildLesson(lesson, seededRng(1));
    expect(exs.filter(isGraded).length).toBeGreaterThanOrEqual(8);
    expect(new Set(exs.map(e => e.key)).size).toBe(exs.length);
    for (const e of exs) {
      if (e.type === 'mcq') {
        expect(e.options.some(o => o.id === e.answerId)).toBe(true);
        expect(new Set(e.options.map(o => o.label)).size).toBe(e.options.length);
        expect(e.options.length).toBeGreaterThanOrEqual(3);
      }
      if (e.type === 'build') {
        const bank = e.bankTokens.map(t => t.token);
        for (const t of e.sentence.tokens) expect(bank).toContain(t);
      }
    }
  });

  it('introduces each new word before testing it', () => {
    const lesson = getLesson('u1-l1')!;
    const exs = buildLesson(lesson, seededRng(7));
    for (const id of lesson.newWordIds) {
      const introAt = exs.findIndex(e => e.type === 'intro' && e.word.id === id);
      const firstTest = exs.findIndex(e => e.type !== 'intro' && e.wordIds.includes(id));
      expect(introAt).toBeGreaterThanOrEqual(0);
      expect(introAt).toBeLessThan(firstTest);
    }
  });

  it('mixes several exercise types in a words lesson', () => {
    const exs = buildLesson(getLesson('u1-l2')!, seededRng(3));
    const types = new Set(exs.map(e => e.type));
    for (const t of ['intro', 'mcq', 'match', 'listenType', 'build', 'fillBlank'] as Exercise['type'][]) {
      expect(types.has(t)).toBe(true);
    }
  });

  it('is deterministic for a given seed', () => {
    const l = getLesson('u3-l4')!;
    expect(buildLesson(l, seededRng(42))).toEqual(buildLesson(l, seededRng(42)));
  });

  it('requeue appends a uniquely keyed copy', () => {
    const exs = buildLesson(getLesson('u1-l1')!, seededRng(1));
    const next = requeue(exs, 1, 1);
    expect(next).toHaveLength(exs.length + 1);
    expect(next[next.length - 1].key).toBe(`${exs[1].key}-retry1`);
  });
});

describe('course store', () => {
  const uid = 'test-user';
  beforeEach(() => useCourseStore.getState().resetCourse(uid));

  it('unlocks lessons strictly in order', () => {
    const s = useCourseStore.getState();
    expect(s.isUnlocked(uid, allLessons[0].id)).toBe(true);
    expect(s.isUnlocked(uid, allLessons[1].id)).toBe(false);
    expect(s.getCurrentLesson(uid)?.id).toBe(allLessons[0].id);

    s.completeLesson(uid, allLessons[0].id, 0.8);
    const s2 = useCourseStore.getState();
    expect(s2.isUnlocked(uid, allLessons[1].id)).toBe(true);
    expect(s2.isUnlocked(uid, allLessons[2].id)).toBe(false);
    expect(s2.getCurrentLesson(uid)?.id).toBe(allLessons[1].id);
    expect(s2.isUnlocked('someone-else', allLessons[1].id)).toBe(false);
  });

  it('keeps best accuracy and counts repeats', () => {
    const s = useCourseStore.getState();
    s.completeLesson(uid, 'u1-l1', 0.9);
    s.completeLesson(uid, 'u1-l1', 0.5);
    const rec = useCourseStore.getState().completedByUser[uid]['u1-l1'];
    expect(rec.bestAccuracy).toBe(0.9);
    expect(rec.count).toBe(2);
    expect(useCourseStore.getState().getUnitProgress(uid, 'u1')).toEqual({ done: 1, total: 5 });
  });

  it('reports course complete when every lesson is done', () => {
    const s = useCourseStore.getState();
    allLessons.forEach(l => s.completeLesson(uid, l.id, 1));
    expect(useCourseStore.getState().getCurrentLesson(uid)).toBeNull();
  });
});
