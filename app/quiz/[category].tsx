import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Animated, ScrollView } from 'react-native';
import { useGlobalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getWordsByCategory, GUEST_ID } from '../../src/data/vocab';
import { speak } from '../../src/services/tts';
import WordArt from '../../src/components/WordArt';
import { useVocabStore } from '../../src/data/vocab';
import { useAuthStore } from '../../src/stores/auth';
import { useSrsStore } from '../../src/stores/srs';
import { awardXp } from '../../src/services/xp';
import { buildQuestions, buildEnglishOptionQuestions, type QuizQuestion } from '../../src/utils/quizBuilder';
import { colors } from '../../src/theme';
import { ProgressBar } from '../../src/components/ui';
import { hapticSuccess, hapticError } from '../../src/utils/haptics';
import { useSettingsStore } from '../../src/stores/settings';

const Quiz = () => {
  const params = useGlobalSearchParams();
  const category = typeof params.category === 'string' ? params.category : '';
  const direction = useSettingsStore(s => s.learningDirection);
  const reverse = params.mode === 'reverse' ? true : params.mode === 'forward' ? false : direction === 'ne-to-en';
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore(s => s.user);
  const learnWord = useVocabStore(s => s.learnWord);
  const isLearned = useVocabStore(s => s.isLearned);
  const learningGoal = useVocabStore(s => s.learningGoal);
  const learningLevel = useVocabStore(s => s.learningLevel);
  const uid = user?.id || GUEST_ID;

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const words = getWordsByCategory(category);
    if (words.length === 0) {
      router.dismissTo('/');
      return;
    }
    setQuestions(reverse ? buildEnglishOptionQuestions(words, 10) : buildQuestions(words, 10));
  }, [category, reverse]);

  useEffect(() => {
    setSelected(null);
    scaleAnim.setValue(1);
  }, [currentQ]);

  const q = questions[currentQ];

  const answer = q ? (reverse ? q.english : q.nepali) : '';

  // In reverse mode, speak the Nepali prompt when the question appears.
  useEffect(() => {
    if (reverse && q) {
      speak(q.nepali, 'ne-NP').catch(() => speak(q.roman, 'en-US'));
    }
  }, [reverse, q]);


  const selectAnswer = (opt: string) => {
    if (selected) return;
    setSelected(opt);

    const correct = opt === answer;
    if (q) useSrsStore.getState().recordResult(uid, q.id, correct, 'quiz');
    if (correct) {
      hapticSuccess();
      const newScore = score + 1;
      setScore(newScore);
      if (!isLearned(uid, q.id)) learnWord(uid, q.id);
      awardXp(uid, 15, 'quiz');
      Animated.spring(scaleAnim, { toValue: 1.05, friction: 3, useNativeDriver: true }).start();
    } else {
      hapticError();
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 8, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -8, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    }

  };

  // Wait for the learner to tap Continue so they can read the green/red feedback.
  const goNext = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      router.replace('/progress');
    }
  };

  const speakWord = () => {
    if (q) speak(q.nepali, 'ne-NP').catch(() => speak(q.roman, 'en-US'));
  };

  if (!q) return (
    <View className="flex-1 bg-[#F8FAFC] justify-center items-center">
      <Text className="text-lg text-[#64748B]">Loading...</Text>
    </View>
  );

  const progress = ((currentQ) / questions.length) * 100;
  const isCorrect = (opt: string) => selected && opt === answer;
  const isWrong = (opt: string) => selected && opt !== answer && opt === selected;

  return (
    <View className="flex-1 bg-[#F8FAFC]">
      <LinearGradient colors={[colors.accent, '#4F46E5']} style={{ paddingTop: insets.top + 12 }} className="px-6 pb-8 rounded-b-[32px]">
        <View className="flex-row items-center justify-between mb-4">
          <TouchableOpacity onPress={() => router.back()} style={{ backgroundColor: 'rgba(255,255,255,0.2)' }} className="p-2 rounded-xl">
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View className="flex-row items-center">
            <Text className="text-yellow-300 text-lg mr-1">⭐</Text>
            <Text className="text-white text-lg font-bold">{score}/{currentQ}</Text>
          </View>
          <View style={{ backgroundColor: 'rgba(255,255,255,0.2)' }} className="px-3 py-1.5 rounded-xl">
            <Text className="text-white font-bold">{currentQ + 1}/{questions.length}</Text>
          </View>
        </View>
        <ProgressBar progress={progress / 100} height={6} color="#FFFFFF" trackColor="rgba(255,255,255,0.3)" />
      </LinearGradient>

      {/* Scrolls so the card never runs under the Continue panel on short screens. */}
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <Animated.View
        style={{ transform: [{ translateX: shakeAnim }, { scale: scaleAnim }] }}
        className="px-6"
      >
        <View style={{ backgroundColor: '#fff', borderRadius: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 5 }} className="p-6 mt-4 items-center">
          <Text className="text-sm uppercase tracking-widest text-[#94A3B8] font-semibold mb-2">
            What does this mean?
          </Text>
          {reverse ? (
            <TouchableOpacity onPress={speakWord} className="items-center mb-6">
              <View className="flex-row items-center">
                <Text className="text-3xl font-bold text-[#0F172A] mr-2">{q.nepali}</Text>
                <Text className="text-2xl">🔊</Text>
              </View>
              <Text className="text-base text-[#64748B] italic mt-1">{q.roman}</Text>
            </TouchableOpacity>
          ) : (
            <>
              <WordArt word={q} size={112} />
              <TouchableOpacity onPress={speakWord} className="flex-row items-center mb-6">
                <Text className="text-3xl font-bold text-[#0F172A] mr-2">{q.english}</Text>
                <Text className="text-2xl">🔊</Text>
              </TouchableOpacity>
            </>
          )}

          <View className="w-full gap-3">
            {q.options.map((opt: string, i: number) => {
              let bgColor = 'bg-[#F8FAFC]';
              let borderColor = 'border-[#E2E8F0]';
              let textColor = 'text-[#0F172A]';

              if (selected) {
                if (opt === answer) {
                  bgColor = 'bg-emerald-50';
                  borderColor = 'border-emerald-500';
                  textColor = 'text-emerald-700';
                } else if (opt === selected) {
                  bgColor = 'bg-red-50';
                  borderColor = 'border-red-400';
                  textColor = 'text-red-600';
                }
              }

              return (
                <TouchableOpacity
                  key={i}
                  onPress={() => selectAnswer(opt)}
                  disabled={!!selected}
                  className={`${bgColor} ${borderColor} border-2 py-4 px-5 rounded-2xl flex-row items-center`}
                >
                  <View className={`w-8 h-8 rounded-full ${selected ? (opt === answer ? 'bg-emerald-500' : opt === selected ? 'bg-red-400' : 'bg-[#E2E8F0]') : 'bg-[#E2E8F0]'} items-center justify-center mr-3`}>
                    <Text className={`font-bold ${selected ? 'text-white' : 'text-[#64748B]'}`}>
                      {opt === answer && selected ? '✓' : opt === selected && selected ? '✗' : String.fromCharCode(65 + i)}
                    </Text>
                  </View>
                  <Text className={`text-lg font-semibold flex-1 ${selected ? (opt === answer ? 'text-emerald-700' : opt === selected ? 'text-red-600' : 'text-[#64748B]') : 'text-[#0F172A]'}`}>
                    {opt}
                  </Text>
                  {opt === answer && selected && (
                    <Text className="text-emerald-500 text-xl">✅</Text>
                  )}
                  {opt === selected && selected !== answer && (
                    <Text className="text-red-400 text-xl">❌</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {!selected && (
          <View className="items-center mt-8">
            <Text className="text-[#94A3B8] text-sm">
              {reverse ? 'Choose the correct English meaning' : 'Choose the correct Nepali translation'}
            </Text>
          </View>
        )}
      </Animated.View>
      </ScrollView>

      {selected && (
        <View
          style={{
            paddingBottom: insets.bottom + 16,
            backgroundColor: selected === answer ? '#ECFDF5' : '#FEF2F2',
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
            elevation: 12,
          }}
          className="px-6 pt-4"
        >
          <Text className={`text-lg font-bold mb-1 ${selected === answer ? 'text-emerald-700' : 'text-red-600'}`}>
            {selected === answer ? 'Correct! 🎉' : 'Not quite'}
          </Text>
          {selected !== answer && (
            <Text className="text-base text-[#0F172A] mb-1">
              Correct answer: <Text className="font-bold">{answer}</Text>
            </Text>
          )}
          <TouchableOpacity
            onPress={goNext}
            activeOpacity={0.85}
            style={{
              marginTop: 12,
              paddingVertical: 16,
              borderRadius: 16,
              alignItems: 'center',
              backgroundColor: selected === answer ? colors.success : colors.danger,
            }}
          >
            <Text className="text-white font-bold text-base">
              {currentQ < questions.length - 1 ? 'CONTINUE' : 'FINISH'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default Quiz;
