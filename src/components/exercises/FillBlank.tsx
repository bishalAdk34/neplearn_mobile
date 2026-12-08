import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { colors } from '../../theme';
import { hapticLight } from '../../utils/haptics';
import type { FillBlankExercise } from '../../data/course/types';
import { ExerciseProps, Instruction, OptionButton } from './common';

export default function FillBlank({ exercise, checked, onReady }: ExerciseProps<FillBlankExercise>) {
  const { sentence, options } = exercise;
  const blankIndex = sentence.blank?.index ?? 0;
  const answer = sentence.tokens[blankIndex];
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    setSelected(null);
    onReady(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.key]);

  const blankColor = checked ? (selected === answer ? colors.success : colors.danger) : colors.accent;

  return (
    <View>
      <Instruction>Fill in the blank</Instruction>
      <Text style={{ color: colors.textSecondary }} className="text-base mb-3">{sentence.english}</Text>
      <View style={{ backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border }} className="p-5 mb-6">
        <Text className="text-brand text-2xl font-bold" style={{ lineHeight: 40 }}>
          {sentence.tokens.map((t, i) => (
            <Text key={i} style={i === blankIndex ? { color: blankColor } : undefined}>
              {i === blankIndex ? (checked ? answer : selected ?? '_____') : t}
              {i < sentence.tokens.length - 1 ? ' ' : ''}
            </Text>
          ))}
        </Text>
        {checked && (
          <Text style={{ color: colors.textSecondary }} className="text-sm mt-2">{sentence.romanTokens.join(' ')}</Text>
        )}
      </View>
      {options.map(opt => {
        let state: 'idle' | 'selected' | 'correct' | 'wrong' = 'idle';
        if (checked) {
          if (opt === answer) state = 'correct';
          else if (opt === selected) state = 'wrong';
        } else if (opt === selected) state = 'selected';
        return (
          <OptionButton
            key={opt}
            label={opt}
            state={state}
            center
            disabled={checked}
            onPress={() => { hapticLight(); setSelected(opt); onReady(opt === answer); }}
          />
        );
      })}
    </View>
  );
}
