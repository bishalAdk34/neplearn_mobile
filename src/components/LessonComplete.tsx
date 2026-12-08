import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { colors } from '../theme';
import Confetti from './Confetti';

type Props = {
  title?: string;
  emoji?: string;
  xp: number;
  /** 0..1 */
  accuracy?: number;
  detail?: string;
  onContinue: () => void;
};

/** Shared end-of-session screen. */
export default function LessonComplete({ title = 'Lesson complete!', emoji = '🪁', xp, accuracy, detail, onContinue }: Props) {
  return (
    <View className="flex-1 items-center justify-center px-6 bg-cream">
      <Confetti active />
      <Text style={{ fontSize: 80, lineHeight: 100 }} className="mb-2">{emoji}</Text>
      <Text className="text-brand text-3xl font-bold mb-2 text-center">{title}</Text>
      {detail ? <Text style={{ color: colors.textSecondary }} className="text-base mb-6 text-center">{detail}</Text> : null}
      <View className="flex-row gap-3 mb-10">
        <Stat label="XP EARNED" value={`+${xp}`} color={colors.warning} />
        {accuracy !== undefined && <Stat label="ACCURACY" value={`${Math.round(accuracy * 100)}%`} color={colors.success} />}
      </View>
      <TouchableOpacity
        onPress={onContinue}
        style={{ backgroundColor: colors.primary, borderRadius: 16 }}
        className="w-full py-4 items-center"
      >
        <Text className="text-white font-bold text-lg">CONTINUE</Text>
      </TouchableOpacity>
    </View>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={{ borderWidth: 2, borderColor: color, borderRadius: 16, minWidth: 120 }} className="overflow-hidden items-center">
      <View style={{ backgroundColor: color }} className="w-full py-1 items-center">
        <Text className="text-white text-xs font-bold tracking-wider">{label}</Text>
      </View>
      <Text style={{ color }} className="text-2xl font-bold py-3">{value}</Text>
    </View>
  );
}
