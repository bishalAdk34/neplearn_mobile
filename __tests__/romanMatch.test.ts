import { canonicalRoman, isRomanMatch } from '../src/utils/romanMatch';

describe('canonicalRoman', () => {
  it('folds chat spellings of छ/च together', () => {
    expect(canonicalRoman('chha')).toBe(canonicalRoman('xa'));
    expect(canonicalRoman('chha')).toBe(canonicalRoman('cha'));
    expect(canonicalRoman('chha')).toBe(canonicalRoman('6'));
  });
  it('folds long vowels, doubled letters and v/w/b', () => {
    expect(canonicalRoman('Aama')).toBe(canonicalRoman('ama'));
    expect(canonicalRoman('Bachcha')).toBe(canonicalRoman('baca'));
    expect(canonicalRoman('Swagat')).toBe(canonicalRoman('sbagat'));
    expect(canonicalRoman('Sadhaĩ')).toBe(canonicalRoman('sadhai'));
  });
});

describe('isRomanMatch', () => {
  it.each([
    ['k xa ra', 'Ke chha ra?'],
    ['ke xa ra', 'Ke chha ra?'],
    ['k 6 ra', 'Ke chha ra?'],
    ['thik xa', 'Thik chha'],
    ['dhanyabaad', 'Dhanyabad'],
    ['tapai kasto hunuhunxa', 'Tapai kasto hunuhunchha?'],
    ['tapailai kasto xa', 'Tapailai kasto chha?'],
    ['ama', 'Aama'],
    ['6', 'Chha'],
  ])('accepts %s for %s', (typed, expected) => {
    expect(isRomanMatch(typed, expected)).toBe(true);
  });

  it.each([
    ['namaste', 'Dhanyabad'],
    ['ek', 'Dui'],
    ['', 'Aama'],
  ])('rejects %s for %s', (typed, expected) => {
    expect(isRomanMatch(typed, expected)).toBe(false);
  });
});
