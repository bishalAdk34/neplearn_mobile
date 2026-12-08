import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { colors } from '../../theme';
import { hapticLight } from '../../utils/haptics';
import type { BuildExercise } from '../../data/course/types';
import { ExerciseProps, Instruction } from './common';

export default function BuildSentence({ exercise, checked, onReady }: ExerciseProps<BuildExercise>) {
  const { sentence, bankTokens } = exercise;
  /** Indexes into bankTokens, in the order the learner picked them. */
  const [picked, setPicked] = useState<number[]>([]);

  useEffect(() => {
    setPicked([]);
    onReady(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.key]);

  const update = (next: number[]) => {
    setPicked(next);
    if (next.length === 0) return onReady(null);
    const answer = next.map(i => bankTokens[i].token);
    onReady(answer.length === sentence.tokens.length && answer.every((t, i) => t === sentence.tokens[i]));
  };

  const borderColor = checked
    ? (picked.map(i => bankTokens[i].token).join(' ') === sentence.tokens.join(' ') ? colors.success : colors.danger)
    : colors.border;

  return (
    <View>
      <Instruction>Translate this sentence</Instruction>
      <View style={{ backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border }} className="p-4 mb-4">
        <Text className="text-ink text-lg font-semibold">{sentence.english}</Text>
      </View>

      <View
        style={{ borderRadius: 16, borderWidth: 2, borderStyle: 'dashed', borderColor, minHeight: 80, backgroundColor: colors.surface }}
        className="p-2 mb-6 flex-row flex-wrap items-center"
      >
        {picked.length === 0 && (
          <Text style={{ color: colors.textTertiary }} className="text-sm px-2">Tap the words below</Text>
        )}
        {picked.map((bi, pos) => (
          <TouchableOpacity
            key={`p-${bi}`}
            disabled={checked}
            onPress={() => { hapticLight(); update(picked.filter((_, i) => i !== pos)); }}
            style={{ backgroundColor: '#FEE2E2', borderRadius: 10 }}
            className="px-3 py-1.5 m-1 items-center"
          >
            <Text className="text-brand text-lg font-semibold">{bankTokens[bi].token}</Text>
            {bankTokens[bi].roman ? <Text style={{ color: colors.textSecondary }} className="text-xs">{bankTokens[bi].roman}</Text> : null}
          </TouchableOpacity>
        ))}
      </View>

      <View className="flex-row flex-wrap justify-center">
        {bankTokens.map((t, i) => {
          const used = picked.includes(i);
          return (
            <TouchableOpacity
              key={`b-${i}`}
              disabled={used || checked}
              onPress={() => { hapticLight(); update([...picked, i]); }}
              style={{
                borderRadius: 10, borderWidth: 2, borderBottomWidth: 4, borderColor: colors.border,
                backgroundColor: used ? colors.mutedSurface : colors.surface, opacity: used ? 0.35 : 1,
              }}
              className="px-4 py-2 m-1 items-center"
            >
              <Text className="text-ink text-lg font-semibold">{t.token}</Text>
              {t.roman ? <Text style={{ color: colors.textSecondary }} className="text-xs">{t.roman}</Text> : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
