import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';
import { speak } from '../services/tts';
import { useAuthStore } from '../stores/auth';
import { useCourseStore } from '../stores/course';
import { useSettingsStore, type TtsVoice } from '../stores/settings';
import { GUEST_ID } from '../data/vocab';
import { VOICE_OPTIONS } from '../utils/voice';

/** Due once ever: after the first finished lesson, unless the user already picked a voice. */
export function isVoiceTipDue(): boolean {
  if (useSettingsStore.getState().voiceTipSeen) return false;
  const uid = useAuthStore.getState().user?.id || GUEST_ID;
  return Object.keys(useCourseStore.getState().completedByUser[uid] ?? {}).length > 0;
}

/** Inline tip under a new word: try both voices on that word and keep one. */
export default function VoiceTip({ text }: { text: string }) {
  // Decided on mount, so picking a voice doesn't make the card vanish mid-comparison.
  const [visible, setVisible] = useState(isVoiceTipDue);
  const voice = useSettingsStore(s => s.ttsVoice);

  // Moving on to the next card counts as seen.
  useEffect(() => {
    if (!visible) return;
    return () => useSettingsStore.getState().markVoiceTipSeen();
  }, [visible]);

  if (!visible) return null;

  const pick = (value: TtsVoice) => {
    useSettingsStore.getState().setTtsVoice(value);
    speak(text, 'ne-NP', { voice: value });
  };

  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.border }} className="p-4 mt-5">
      <View className="flex-row items-center mb-3">
        <Text className="text-ink text-base font-bold flex-1">Which voice do you like?</Text>
        <TouchableOpacity onPress={() => setVisible(false)} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close tip">
          <Ionicons name="close" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>
      <View className="flex-row" style={{ gap: 12 }}>
        {VOICE_OPTIONS.map(opt => {
          const selected = opt.value === voice;
          return (
            <TouchableOpacity
              key={opt.value}
              onPress={() => pick(opt.value)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${opt.label} voice`}
              style={{ borderRadius: 14, borderWidth: 2, borderColor: selected ? colors.primary : colors.border }}
              className="flex-1 flex-row items-center justify-center py-3"
            >
              <Ionicons name="volume-high-outline" size={18} color={selected ? colors.primary : colors.textSecondary} />
              <Text style={{ color: selected ? colors.primary : colors.ink }} className="text-base font-semibold ml-2">{opt.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <Text style={{ color: colors.textSecondary }} className="text-xs text-center mt-3">You can change this any time in Settings.</Text>
    </View>
  );
}
