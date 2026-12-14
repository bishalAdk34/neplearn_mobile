import React from 'react';
import { View, Text, Image } from 'react-native';
import { colors, shadows } from '../theme';
import { wordImages } from '../data/wordImages';
import type { Word } from '../data/vocabList';

const DEVANAGARI_DIGITS = '०१२३४५६७८९';
const NUMBER_VALUES: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
  eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70,
  eighty: 80, ninety: 90, hundred: 100, thousand: 1000,
};
const COLOR_SWATCHES: Record<string, string> = {
  red: '#DC2626', blue: '#2563EB', green: '#16A34A', yellow: '#FACC15', black: '#111827',
  white: '#FFFFFF', orange: '#F97316', purple: '#7C3AED', brown: '#92400E', pink: '#EC4899',
};

export const toDevanagariNumeral = (n: number) => String(n).replace(/\d/g, d => DEVANAGARI_DIGITS[Number(d)]);

export type WordArtKind = 'picture' | 'swatch' | 'numeral' | 'none';

/** What WordArt will draw for a word. Never an emoji. */
export function wordArtKind(word: Pick<Word, 'id' | 'english' | 'category'>): WordArtKind {
  if (wordImages[word.id] !== undefined) return 'picture';
  if (word.category === 'colors' && COLOR_SWATCHES[word.english.toLowerCase()]) return 'swatch';
  if (word.category === 'numbers' && NUMBER_VALUES[word.english.toLowerCase()] !== undefined) return 'numeral';
  return 'none';
}

type Props = {
  word: Pick<Word, 'id' | 'english' | 'category'>;
  /** Outer edge length in px. */
  size?: number;
  marginBottom?: number;
};

/**
 * The single way a word's picture is shown: a bundled illustration in a consistent card,
 * a colour swatch, or a Devanagari numeral. Words with no honest picture (yes, please,
 * Tuesday…) render nothing, and the Nepali text itself is never drawn here, so it can't
 * give away a quiz answer.
 */
export default function WordArt({ word, size = 112, marginBottom = 16 }: Props) {
  const kind = wordArtKind(word);
  if (kind === 'none') return null;

  const frame = {
    width: size,
    height: size,
    borderRadius: size * 0.22,
    marginBottom,
    overflow: 'hidden' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderWidth: 2,
    borderColor: colors.border,
    ...shadows.card,
  };

  if (kind === 'picture') {
    return (
      <View style={[frame, { backgroundColor: '#FFFFFF' }]} accessibilityRole="image" accessibilityLabel={word.english}>
        <Image source={wordImages[word.id]} style={{ width: size - 4, height: size - 4 }} resizeMode="contain" />
      </View>
    );
  }

  if (kind === 'swatch') {
    const fill = COLOR_SWATCHES[word.english.toLowerCase()];
    return (
      <View style={[frame, { backgroundColor: '#FFFFFF' }]} accessibilityRole="image" accessibilityLabel={`${word.english} colour`}>
        <View style={{ width: size * 0.62, height: size * 0.62, borderRadius: size * 0.31, backgroundColor: fill, borderWidth: fill === '#FFFFFF' ? 2 : 0, borderColor: colors.border }} />
      </View>
    );
  }

  const n = NUMBER_VALUES[word.english.toLowerCase()];
  return (
    <View style={[frame, { backgroundColor: colors.warmSurface }]} accessibilityRole="image" accessibilityLabel={String(n)}>
      <Text style={{ color: colors.primary, fontSize: size * (n >= 100 ? 0.3 : 0.42), fontWeight: '800', lineHeight: size * 0.56 }}>
        {toDevanagariNumeral(n)}
      </Text>
      <Text style={{ color: colors.warmInk, fontSize: size * 0.13, fontWeight: '700' }}>{n}</Text>
    </View>
  );
}
