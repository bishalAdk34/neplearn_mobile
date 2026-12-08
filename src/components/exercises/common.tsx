import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { colors } from '../../theme';
import { speak } from '../../services/tts';
import type { TtsLang } from '../../data/course/types';

/** Shared props for every exercise widget. */
export interface ExerciseProps<E> {
  exercise: E;
  /** True once the learner pressed Check — show right/wrong styling, lock input. */
  checked: boolean;
  /** Report the current answer: true/false when answerable, null when not ready yet. */
  onReady: (correct: boolean | null) => void;
}

export function WordImage({ image, size = 96 }: { image?: string; size?: number }) {
  if (!image) return null;
  if (image.startsWith('http')) {
    return <Image source={{ uri: image }} style={{ width: size, height: size, borderRadius: 16, marginBottom: 12 }} />;
  }
  return (
    <Text style={{ fontSize: size * 0.6, lineHeight: size * 0.8, marginBottom: 8, textAlign: 'center' }}>{image}</Text>
  );
}

export function SpeakButton({ text, lang, size = 44 }: { text: string; lang: TtsLang; size?: number }) {
  return (
    <TouchableOpacity
      accessibilityLabel="Play audio"
      onPress={() => speak(text, lang)}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: '#FEE2E2', alignItems: 'center', justifyContent: 'center' }}
    >
      <Text style={{ fontSize: size * 0.45 }}>🔊</Text>
    </TouchableOpacity>
  );
}

export function Instruction({ children }: { children: React.ReactNode }) {
  return <Text className="text-ink text-xl font-bold mb-4">{children}</Text>;
}

type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'dim';

export function optionColors(state: OptionState) {
  switch (state) {
    case 'selected': return { borderColor: colors.primary, backgroundColor: '#FEE2E2' };
    case 'correct': return { borderColor: colors.success, backgroundColor: '#D1FAE5' };
    case 'wrong': return { borderColor: colors.danger, backgroundColor: '#FEE2E2' };
    case 'dim': return { borderColor: colors.border, backgroundColor: colors.mutedSurface, opacity: 0.5 };
    default: return { borderColor: colors.border, backgroundColor: colors.surface };
  }
}

export function OptionButton({
  label, sub, state, onPress, disabled, center,
}: {
  label: string; sub?: string; state: OptionState; onPress: () => void; disabled?: boolean; center?: boolean;
}) {
  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      style={{ borderRadius: 14, borderWidth: 2, borderBottomWidth: 4, ...optionColors(state) }}
      className={`px-4 py-3 mb-3 ${center ? 'items-center' : ''}`}
    >
      <Text className="text-ink text-lg font-semibold">{label}</Text>
      {sub ? <Text style={{ color: colors.textSecondary }} className="text-sm">{sub}</Text> : null}
    </TouchableOpacity>
  );
}
