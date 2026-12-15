import { buildTutorContext, expandChatSpelling, findReferences } from '../src/data/tutorContext';
import { vocab } from '../src/data/vocabList';

describe('findReferences', () => {
  it('finds entries by English, inflected English, roman and Devanagari', () => {
    expect(findReferences('How do I say water?').some(e => /water/i.test(e.english))).toBe(true);
    expect(findReferences('eating').some(e => /eat/i.test(e.english))).toBe(true);
    expect(findReferences('what does dhanyabaad mean').some(e => e.nepali.includes('धन्यवाद'))).toBe(true);
    expect(findReferences('धन्यवाद').some(e => e.nepali.includes('धन्यवाद'))).toBe(true);
  });

  it('returns nothing for filler-only messages and respects the limit', () => {
    expect(findReferences('how do you say this')).toEqual([]);
    expect(findReferences('water food house mother eat', 3)).toHaveLength(3);
  });
});

describe('expandChatSpelling', () => {
  it('expands Nepali chat spelling but not English words', () => {
    expect(expandChatSpelling('ma ghar janxu, man parxa')).toBe('ma ghar janchhu, man parchha');
    expect(expandChatSpelling('next taxi example')).toBe('next taxi example');
  });
});

describe('buildTutorContext', () => {
  it('sends real words, never bare ids', () => {
    const word = vocab[0];
    const ctx = buildTutorContext({ message: 'hi', learnedIds: [word.id, 999999] });
    expect(ctx).toContain(word.nepali);
    expect(ctx).toContain(word.english);
    expect(ctx).not.toContain('999999');
  });

  it('includes mistakes and current lesson, and stays small for a full vocabulary', () => {
    const ctx = buildTutorContext({
      message: 'water food house mother eat sentence word order',
      learnedIds: vocab.map(w => w.id),
      mistakeIds: [vocab[2].id],
      currentLessonTitle: 'Family',
    });
    expect(ctx).toContain('KEEPS MISSING');
    expect(ctx).toContain('Family');
    expect(ctx.length).toBeLessThan(6000);
  });
});
