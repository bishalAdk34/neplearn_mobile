import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { colors, shadows } from '../../theme';
import { speak } from '../../services/tts';
import { hapticLight } from '../../utils/haptics';
import type { McqExercise } from '../../data/course/types';
import { ExerciseProps, Instruction, OptionButton, SpeakButton } from './common';
import WordArt from '../WordArt';

export default function MultipleChoice({ exercise, checked, onReady }: ExerciseProps<McqExercise>) {
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    setSelected(null);
    onReady(null);
    if (exercise.tts) speak(exercise.tts.text, exercise.tts.lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.key]);

  const choose = (id: string) => {
    hapticLight();
    setSelected(id);
    onReady(id === exercise.answerId);
  };

  return (
    <View>
      <Instruction>{exercise.instruction}</Instruction>
      <View style={{ backgroundColor: colors.surface, borderRadius: 24, ...shadows.card }} className="p-5 mb-6 items-center">
        {exercise.art ? <WordArt word={exercise.art} size={88} marginBottom={12} /> : null}
        <Text className="text-brand text-3xl font-bold text-center" style={{ lineHeight: 44 }}>{exercise.prompt}</Text>
        {exercise.promptSub ? (
          <Text style={{ color: colors.textSecondary }} className="text-base mt-1">{exercise.promptSub}</Text>
        ) : null}
        {exercise.tts ? (
          <View className="mt-3"><SpeakButton text={exercise.tts.text} lang={exercise.tts.lang} size={40} /></View>
        ) : null}
      </View>
      {exercise.options.map(opt => {
        let state: 'idle' | 'selected' | 'correct' | 'wrong' = 'idle';
        if (checked) {
          if (opt.id === exercise.answerId) state = 'correct';
          else if (opt.id === selected) state = 'wrong';
        } else if (opt.id === selected) state = 'selected';
        return (
          <OptionButton
            key={opt.id}
            label={opt.label}
            sub={opt.sub}
            state={state}
            disabled={checked}
            onPress={() => choose(opt.id)}
          />
        );
      })}
    </View>
  );
}
