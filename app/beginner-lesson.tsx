import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useGlobalSearchParams, useRouter } from 'expo-router';
import { ScreenHeader, ProgressBar } from '../src/components/ui';
import { JOURNEY_DAYS, buildJourneySteps } from '../src/data/beginnerJourney';
import { useJourneyStore, nextJourneyDay } from '../src/stores/journey';
import { useAuthStore } from '../src/stores/auth';
import { GUEST_ID, useVocabStore } from '../src/data/vocab';
import { useSrsStore } from '../src/stores/srs';
import { speak } from '../src/services/tts';
import { awardXp } from '../src/services/xp';
import { colors } from '../src/theme';

export default function BeginnerLesson() {
  const { day: param } = useGlobalSearchParams<{ day?: string | string[] }>();
  const dayNumber = Number(Array.isArray(param) ? param[0] : param);
  const uid = useAuthStore(s => s.user?.id) || GUEST_ID;
  return <LessonSession key={`${uid}:${dayNumber}`} uid={uid} dayNumber={dayNumber} />;
}

function LessonSession({ uid, dayNumber }: { uid: string; dayNumber: number }) {
  const router = useRouter();
  const progress = useJourneyStore(s => s.byUser[uid]);
  const [hydrated, setHydrated] = useState(useJourneyStore.persist.hasHydrated());
  const [replayCursor, setReplayCursor] = useState(0);
  const [selection, setSelection] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [heard, setHeard] = useState(false);
  const [transcript, setTranscript] = useState(false);
  const [finished, setFinished] = useState(false);
  const [earned, setEarned] = useState(false);
  const [audioBusy, setAudioBusy] = useState(false);
  const scroll = useRef<ScrollView>(null);
  const completing = useRef(false);
  // Freeze replay status only after persisted progress is available.
  const replay = useRef<boolean | null>(null);
  useEffect(() => {
    const unsubscribe = useJourneyStore.persist.onFinishHydration(() => setHydrated(true));
    if (useJourneyStore.persist.hasHydrated()) setHydrated(true);
    return unsubscribe;
  }, []);
  if (hydrated && replay.current === null) replay.current = progress?.completed.includes(dayNumber) ?? false;
  const day = JOURNEY_DAYS.find(d => d.day === dayNumber);
  const steps = day ? buildJourneySteps(day) : [];
  const cursor = replay.current ? replayCursor : progress?.cursors[dayNumber] ?? 0;
  const step = steps[cursor];

  const resetAnswer = () => {
    setSelection(null); setFeedback(null); setHeard(false); setTranscript(false);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const next = () => {
    if (!day || !step || completing.current) return;
    completing.current = true;
    if (step.kind === 'word-recall' && !replay.current) {
      useVocabStore.getState().learnWord(uid, step.item.id);
      useSrsStore.getState().recordResult(uid, step.item.id, true, 'lesson');
    }
    if (replay.current) setReplayCursor(cursor + 1);
    else {
      const firstCompletion = useJourneyStore.getState().advance(uid, day.day, cursor);
      if (firstCompletion) {
        setEarned(true);
        useVocabStore.getState().incrementCompletedLessons(uid);
        void awardXp(uid, 60, 'lesson').catch(error => console.warn('Journey XP failed:', error));
      }
    }
    if (cursor + 1 === steps.length) setFinished(true);
    resetAnswer();
    completing.current = false;
  };
  const play = async () => {
    if (!step || audioBusy) return;
    setAudioBusy(true);
    try { await speak(step.item.nepali); setHeard(true); }
    finally { setAudioBusy(false); }
  };

  if (!hydrated) return <View className="flex-1 bg-cream items-center justify-center"><ActivityIndicator color={colors.primary} /></View>;
  if (!day || (!replay.current && day.day > nextJourneyDay(progress))) return <View className="flex-1 bg-cream"><ScreenHeader title="Beginner journey" /><Text className="p-5 text-ink">Choose an unlocked lesson from your seven-day plan.</Text><TouchableOpacity className="p-5" onPress={() => router.replace('/beginner-journey')}><Text className="text-brand font-bold">View plan →</Text></TouchableOpacity></View>;
  if (finished || !step) return <View className="flex-1 bg-cream"><ScreenHeader title="Lesson complete" /><View className="p-6 flex-1 justify-center">
    <Text className="text-ink text-3xl font-bold mb-4">{day.day === 7 ? 'Your first seven lessons: done!' : `Day ${day.day} complete!`}</Text>
    <Text className="text-ink text-lg mb-4">You practiced how to {day.outcome.charAt(0).toLowerCase() + day.outcome.slice(1)}</Text>
    <Text style={{ color: colors.textSecondary }} className="text-base mb-5">Try it with someone today. Say the phrases aloud once more before your next lesson.</Text>
    <Text className="text-brand font-bold mb-6">{earned ? '+60 XP earned' : 'Practice complete'}</Text>
    <Action label="Back to home" onPress={() => router.replace('/')} />
    <TouchableOpacity className="py-5 items-center" onPress={() => router.replace('/beginner-journey')}><Text className="text-brand font-bold">See your journey →</Text></TouchableOpacity>
  </View></View>;

  const teaching = step.kind === 'word' || step.kind === 'sentence';
  const label = { word: 'Learn a word', 'word-recall': 'Remember a word', sentence: 'Build a useful sentence', listen: 'Listen closely', recall: 'Recall without a hint', conversation: 'Your turn to reply' }[step.kind];
  return <View className="flex-1 bg-cream">
    <ScreenHeader title={`Day ${day.day}: ${day.title}`} />
    <ScrollView ref={scroll} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Text style={{ color: colors.textSecondary }} className="mb-2">{cursor + 1} of {steps.length} · {label}</Text>
      <ProgressBar progress={cursor / steps.length} />
      <Text className="text-ink text-2xl font-bold mt-6 mb-4">{teaching ? label : step.prompt}</Text>
      {teaching ? <View className="p-6 mb-5" style={{ backgroundColor: colors.surface, borderRadius: 20 }}>
        <Text className="text-brand text-3xl font-bold mb-3">{step.item.nepali}</Text>
        <Text className="text-ink text-lg mb-2">{step.item.roman}</Text>
        <Text style={{ color: colors.textSecondary }} className="text-lg mb-5">{step.item.english}</Text>
        <Action label={audioBusy ? 'Playing…' : 'Listen and say it aloud'} onPress={() => { void play(); }} disabled={audioBusy} />
      </View> : <>
        {step.kind === 'listen' && <View className="mb-5">
          <Action label={audioBusy ? 'Playing…' : heard ? 'Listen again' : 'Play phrase'} onPress={() => { void play(); }} disabled={audioBusy} />
          <Text style={{ color: colors.textSecondary }} className="mt-3">Audio may need internet if your device has no Nepali voice.</Text>
          <TouchableOpacity className="py-3" onPress={() => { setTranscript(true); setHeard(true); }}><Text className="text-brand font-semibold">{transcript ? step.item.nepali : 'Cannot hear it? Show the transcript'}</Text></TouchableOpacity>
        </View>}
        {step.kind === 'conversation' && <Text style={{ color: colors.textSecondary }} className="mb-4">Imagine this exchange. Choose your reply, then say it aloud.</Text>}
        {step.options.map(option => <TouchableOpacity key={option.id} accessibilityRole="button" accessibilityState={{ selected: selection === option.id, disabled: feedback === 'correct' || (step.kind === 'listen' && !heard) }} disabled={feedback === 'correct' || (step.kind === 'listen' && !heard)} onPress={() => { setSelection(option.id); setFeedback(null); }} className="p-5 mb-3" style={{ backgroundColor: colors.surface, borderRadius: 16, borderWidth: 2, borderColor: selection === option.id ? colors.primary : colors.border }}>
          <Text className="text-ink text-lg">{step.kind === 'listen' ? option.english : option.nepali}</Text>
          {step.kind !== 'listen' && <Text style={{ color: colors.textSecondary }} className="mt-1">{option.roman}</Text>}
        </TouchableOpacity>)}
      </>}
      {feedback && <View className="p-4 mb-4" accessibilityLiveRegion="polite" style={{ backgroundColor: feedback === 'correct' ? '#D1FAE5' : colors.warmSurface, borderRadius: 16 }}>
        <Text className="text-ink font-bold mb-2">{feedback === 'correct' ? 'That’s right. Say it aloud!' : 'Try again. Here is the phrase to remember:'}</Text>
        <Text className="text-ink text-lg">{step.item.nepali}</Text><Text className="text-ink">{step.item.roman} · {step.item.english}</Text>
      </View>}
      {teaching && <Text style={{ color: colors.textSecondary }} className="mb-5">{step.kind === 'sentence' ? day.tip : 'Read it, listen if you can, and say it aloud. You will use it in this lesson.'}</Text>}
      {teaching || feedback === 'correct' ? <Action label={cursor + 1 === steps.length ? 'Finish lesson' : 'Continue'} onPress={next} /> : <Action label="Check answer" disabled={selection === null} onPress={() => setFeedback(selection === step.item.id ? 'correct' : 'wrong')} />}
    </ScrollView>
  </View>;
}

function Action({ label, onPress, disabled = false }: { label: string; onPress: () => void; disabled?: boolean }) {
  return <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} className="py-4 px-5 items-center rounded-xl" style={{ backgroundColor: disabled ? colors.disabled : colors.primary }}><Text className="text-white text-base font-bold">{label}</Text></TouchableOpacity>;
}
