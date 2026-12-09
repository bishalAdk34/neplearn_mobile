import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenHeader } from '../src/components/ui';
import { JOURNEY_DAYS, buildJourneySteps } from '../src/data/beginnerJourney';
import { useJourneyStore, nextJourneyDay } from '../src/stores/journey';
import { useAuthStore } from '../src/stores/auth';
import { GUEST_ID } from '../src/data/vocab';
import { colors } from '../src/theme';

export default function BeginnerJourney() {
  const router = useRouter();
  const uid = useAuthStore(s => s.user?.id) || GUEST_ID;
  const progress = useJourneyStore(s => s.byUser[uid]);
  const next = nextJourneyDay(progress);
  return <View className="flex-1 bg-cream">
    <ScreenHeader title="Your first 7 days" />
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Text className="text-ink text-2xl font-bold mb-3">Small lessons. Useful conversations.</Text>
      <Text style={{ color: colors.textSecondary }} className="text-base mb-5">Practice for 5–8 minutes a day, or go at your own pace. Learn words and sentences, listen, recall, and try a short conversation. Your place saves on this device.</Text>
      {JOURNEY_DAYS.map(day => {
        const done = progress?.completed.includes(day.day);
        const locked = day.day > next && !done;
        return <TouchableOpacity key={day.day} accessibilityRole="button" accessibilityState={{ disabled: locked }} disabled={locked} onPress={() => router.push({ pathname: '/beginner-lesson', params: { day: String(day.day) } })} className="p-5 mb-3" style={{ backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: day.day === next ? colors.primary : colors.border, opacity: locked ? 0.6 : 1 }}>
          <Text style={{ color: done ? colors.successDark : colors.primary }} className="font-bold mb-2">DAY {day.day} · {done ? '✓ Completed · Replay' : locked ? 'Complete the previous lesson to unlock' : `${progress?.cursors[day.day] ?? 0}/${buildJourneySteps(day).length} steps`}</Text>
          <Text className="text-ink text-lg font-bold mb-2">{day.title}</Text>
          <Text style={{ color: colors.textSecondary }}>{day.outcome}</Text>
        </TouchableOpacity>;
      })}
    </ScrollView>
  </View>;
}
