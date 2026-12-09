import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { JOURNEY_DAYS, buildJourneySteps } from '../data/beginnerJourney';
import { useJourneyStore, nextJourneyDay } from '../stores/journey';
import { colors } from '../theme';
import { ProgressBar } from './ui';

export default function JourneyCard({ uid }: { uid: string }) {
  const router = useRouter();
  const progress = useJourneyStore(s => s.byUser[uid]);
  const day = JOURNEY_DAYS[nextJourneyDay(progress) - 1];
  const completed = progress?.completed.length ?? 0;
  const cursor = progress?.cursors[day.day] ?? 0;
  return (
    <View className="mx-5 mb-6 p-5" style={{ backgroundColor: colors.primary, borderRadius: 24 }}>
      <Text className="text-white/80 text-sm font-semibold mb-2">YOUR FIRST 7 DAYS · {completed}/7 COMPLETE</Text>
      <Text className="text-white text-2xl font-bold mb-2">{completed === 7 ? 'You built a foundation!' : `Day ${day.day}: ${day.title}`}</Text>
      <Text className="text-white/90 text-base mb-4">{completed === 7 ? 'Keep these conversations fresh by practicing again.' : day.outcome}</Text>
      <ProgressBar progress={completed / 7} color={colors.warning} trackColor="rgba(255,255,255,0.2)" />
      <Text className="text-white/80 text-sm mt-3 mb-4">{completed === 7 ? 'Seven lessons completed' : `5–8 minutes · ${cursor}/${buildJourneySteps(day).length} steps`}</Text>
      <TouchableOpacity accessibilityRole="button" className="py-4 items-center rounded-xl" style={{ backgroundColor: colors.surface }} onPress={() => router.push(completed === 7 ? '/beginner-journey' : { pathname: '/beginner-lesson', params: { day: String(day.day) } })}>
        <Text className="text-brand text-base font-bold">{completed === 7 ? 'Practice your journey' : cursor ? 'Continue today’s lesson' : 'Start today’s lesson'}</Text>
      </TouchableOpacity>
      {completed < 7 && <TouchableOpacity accessibilityRole="button" className="pt-4 items-center" onPress={() => router.push('/beginner-journey')}><Text className="text-white font-semibold">See the seven-day plan →</Text></TouchableOpacity>}
    </View>
  );
}
