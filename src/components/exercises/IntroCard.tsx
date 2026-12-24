import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { colors, shadows } from '../../theme';
import { speak } from '../../services/tts';
import type { IntroExercise } from '../../data/course/types';
import { ExerciseProps, Instruction, SpeakButton } from './common';
import WordArt from '../WordArt';
import VoiceTip from '../VoiceTip';

export default function IntroCard({ exercise, onReady }: ExerciseProps<IntroExercise>) {
  const { word } = exercise;

  useEffect(() => {
    onReady(true);
    speak(word.nepali, 'ne-NP');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.key]);

  return (
    <View>
      <View style={{ backgroundColor: colors.warmSurface, borderRadius: 999, alignSelf: 'flex-start' }} className="px-3 py-1 mb-3">
        <Text style={{ color: colors.warmInk }} className="text-xs font-bold tracking-wider">NEW WORD</Text>
      </View>
      <Instruction>{word.english}</Instruction>
      <View style={{ backgroundColor: colors.surface, borderRadius: 24, ...shadows.card }} className="p-6 items-center">
        <WordArt word={word} size={128} />
        <Text className="text-brand text-4xl font-bold text-center" style={{ lineHeight: 52 }}>{word.nepali}</Text>
        <Text style={{ color: colors.textSecondary }} className="text-lg mb-4">{word.roman}</Text>
        <SpeakButton text={word.nepali} lang="ne-NP" />
      </View>
      <VoiceTip text={word.nepali} />
    </View>
  );
}
