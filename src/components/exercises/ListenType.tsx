import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadows } from '../../theme';
import { speak } from '../../services/tts';
import { hapticLight } from '../../utils/haptics';
import { isPronunciationMatch } from '../../hooks/useSpeechRecognition';
import type { ListenTypeExercise } from '../../data/course/types';
import { ExerciseProps, Instruction } from './common';

const SLOW_RATE = 0.5;

export default function ListenType({ exercise, checked, onReady }: ExerciseProps<ListenTypeExercise>) {
  const { word } = exercise;
  const [typed, setTyped] = useState('');
  const [correct, setCorrect] = useState(false);

  const play = (rate?: number) => speak(word.nepali, 'ne-NP', rate !== undefined ? { rate } : undefined);

  useEffect(() => {
    setTyped('');
    onReady(null);
    play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.key]);

  const change = (text: string) => {
    setTyped(text);
    if (!text.trim()) {
      onReady(null);
      return;
    }
    const ok = isPronunciationMatch(text.trim().toLowerCase(), word.roman.toLowerCase());
    setCorrect(ok);
    onReady(ok);
  };

  return (
    <View>
      <Instruction>Type what you hear</Instruction>
      <View style={{ backgroundColor: colors.surface, borderRadius: 24, ...shadows.card }} className="p-6 items-center mb-6">
        <View className="flex-row items-center">
          <TouchableOpacity
            accessibilityLabel="Play audio"
            onPress={() => { hapticLight(); play(); }}
            style={{ backgroundColor: colors.primary }}
            className="w-20 h-20 rounded-full items-center justify-center mr-4"
          >
            <Ionicons name="volume-high" size={36} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityLabel="Play slowly"
            onPress={() => { hapticLight(); play(SLOW_RATE); }}
            style={{ borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.surface }}
            className="w-14 h-14 rounded-full items-center justify-center"
          >
            <Text className="text-lg">🐢</Text>
          </TouchableOpacity>
        </View>
        {checked && (
          <View className="items-center mt-4">
            <Text className="text-brand text-2xl font-bold">{word.nepali}</Text>
            <Text style={{ color: colors.textSecondary }}>{word.roman} · {word.english}</Text>
          </View>
        )}
      </View>
      <TextInput
        editable={!checked}
        value={typed}
        onChangeText={change}
        placeholder="Type in Roman letters, e.g. namaste"
        placeholderTextColor={colors.textTertiary}
        autoCapitalize="none"
        autoCorrect={false}
        style={{
          borderRadius: 14,
          borderWidth: 2,
          borderColor: checked ? (correct ? colors.success : colors.danger) : colors.border,
          backgroundColor: checked ? (correct ? '#D1FAE5' : '#FEE2E2') : colors.surface,
        }}
        className="p-4 text-ink text-lg font-semibold"
      />
    </View>
  );
}
