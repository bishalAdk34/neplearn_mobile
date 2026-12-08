import React, { useCallback, useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { ProgressBar } from './ui';
import { ExerciseView } from './exercises';
import LessonComplete from './LessonComplete';
import type { Exercise, Lesson } from '../data/course/types';
import { isGraded } from '../data/course/types';
import { buildLesson, requeue } from '../utils/lessonBuilder';
import { useSrsStore } from '../stores/srs';
import { useVocabStore } from '../data/vocab';
import { useCourseStore } from '../stores/course';
import { awardXp } from '../services/xp';
import { maybeShowNotifPrompt } from '../stores/notifPrompt';
import { hapticError, hapticSuccess } from '../utils/haptics';

export const XP_PER_CORRECT = 20;

function answerText(ex: Exercise): string {
  switch (ex.type) {
    case 'mcq': return ex.answerText;
    case 'listenType': return `${ex.word.nepali} (${ex.word.roman})`;
    case 'build': return `${ex.sentence.tokens.join(' ')}\n${ex.sentence.romanTokens.join(' ')}`;
    case 'fillBlank': return ex.sentence.tokens.join(' ');
    default: return '';
  }
}

/** Strip retry suffixes so a requeued exercise maps back to its original. */
const baseKey = (key: string) => key.replace(/-retry\d+$/, '');

type Props = {
  lesson: Lesson;
  uid: string;
  onExit: () => void;
  onDone: () => void;
};

export default function LessonPlayer({ lesson, uid, onExit, onDone }: Props) {
  const insets = useSafeAreaInsets();
  const [queue, setQueue] = useState<Exercise[]>(() => buildLesson(lesson));
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState<boolean | null>(null);
  const [checked, setChecked] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);
  const [showTip, setShowTip] = useState(!!lesson.tip);
  const [confirmExit, setConfirmExit] = useState(false);
  const [result, setResult] = useState<{ xp: number; accuracy: number } | null>(null);
  /** First-attempt outcome per original exercise key (graded only). */
  const firstTry = useRef(new Map<string, boolean>());
  const retries = useRef(0);

  const totalGraded = useMemo(() => queue.filter(e => isGraded(e) && !/-retry\d+$/.test(e.key)).length, [queue]);
  const exercise = queue[index];

  const onReady = useCallback((c: boolean | null) => setReady(c), []);

  const finish = () => {
    const correctFirst = [...firstTry.current.values()].filter(Boolean).length;
    const accuracy = totalGraded > 0 ? correctFirst / totalGraded : 1;
    const xp = correctFirst * XP_PER_CORRECT;
    const { learnWord } = useVocabStore.getState();
    lesson.newWordIds.forEach(id => learnWord(uid, id));
    useCourseStore.getState().completeLesson(uid, lesson.id, accuracy);
    awardXp(uid, xp, 'lesson');
    hapticSuccess();
    maybeShowNotifPrompt();
    setResult({ xp, accuracy });
  };

  const check = () => {
    if (ready === null || !exercise) return;
    const correct = ready;
    setChecked(true);
    setLastCorrect(correct);
    if (!isGraded(exercise)) return;

    const key = baseKey(exercise.key);
    if (!firstTry.current.has(key)) {
      firstTry.current.set(key, correct);
      // SRS only sees the first attempt, so retries can't inflate a word's box.
      const srs = useSrsStore.getState();
      exercise.wordIds.forEach(id => srs.recordResult(uid, id, correct, 'lesson'));
    }
    if (correct) {
      hapticSuccess();
    } else {
      hapticError();
      retries.current += 1;
      setQueue(q => requeue(q, index, retries.current));
    }
  };

  const next = () => {
    if (index + 1 >= queue.length) {
      finish();
      return;
    }
    setIndex(i => i + 1);
    setChecked(false);
    setReady(null);
  };

  if (result) {
    return (
      <LessonComplete
        xp={result.xp}
        accuracy={result.accuracy}
        detail={lesson.newWordIds.length > 0 ? `${lesson.newWordIds.length} new words learned` : lesson.title}
        onContinue={onDone}
      />
    );
  }

  if (showTip) {
    return (
      <View className="flex-1 bg-cream px-6 justify-center" style={{ paddingTop: insets.top }}>
        <Text style={{ fontSize: 64, lineHeight: 80 }} className="text-center mb-4">👵🏽</Text>
        <Text className="text-brand text-2xl font-bold text-center mb-1">{lesson.title}</Text>
        <Text style={{ color: colors.textSecondary }} className="text-center mb-6">Aama says…</Text>
        <View style={{ backgroundColor: colors.surface, borderRadius: 20, borderWidth: 2, borderColor: colors.border }} className="p-5 mb-10">
          <Text className="text-ink text-base" style={{ lineHeight: 24 }}>{lesson.tip}</Text>
        </View>
        <TouchableOpacity onPress={() => setShowTip(false)} style={{ backgroundColor: colors.primary, borderRadius: 16 }} className="py-4 items-center">
          <Text className="text-white font-bold text-lg">START</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onExit} className="py-4 items-center">
          <Text style={{ color: colors.textSecondary }} className="font-semibold">Not now</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!exercise) return null;

  const isIntro = exercise.type === 'intro';
  const progress = Math.min(firstTry.current.size / Math.max(totalGraded, 1), 1);

  return (
    <View className="flex-1 bg-cream">
      {/* Header */}
      <View style={{ paddingTop: insets.top + 8 }} className="flex-row items-center px-5 pb-4">
        <TouchableOpacity accessibilityLabel="Quit lesson" onPress={() => setConfirmExit(true)}>
          <Ionicons name="close" size={28} color={colors.textSecondary} />
        </TouchableOpacity>
        <View className="flex-1 ml-4">
          <ProgressBar progress={progress} height={14} color={colors.success} trackColor={colors.border} />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <ExerciseView key={exercise.key} exercise={exercise} checked={checked} onReady={onReady} />
      </ScrollView>

      {/* Footer / feedback */}
      <View
        style={{
          paddingBottom: insets.bottom + 16,
          backgroundColor: checked && !isIntro ? (lastCorrect ? '#D1FAE5' : '#FEE2E2') : colors.background,
        }}
        className="px-5 pt-4"
      >
        {checked && !isIntro && (
          <View className="mb-3">
            <Text style={{ color: lastCorrect ? colors.successDark : colors.danger }} className="text-xl font-bold">
              {lastCorrect ? 'Sabash! 🎉' : 'Correct answer:'}
            </Text>
            {!lastCorrect && answerText(exercise) ? (
              <Text style={{ color: colors.danger }} className="text-base mt-1">{answerText(exercise)}</Text>
            ) : null}
            {!lastCorrect && <Text style={{ color: colors.textSecondary }} className="text-xs mt-1">You'll see this one again.</Text>}
          </View>
        )}
        {isIntro || checked ? (
          <TouchableOpacity
            onPress={next}
            style={{ backgroundColor: isIntro || lastCorrect ? colors.success : colors.danger, borderRadius: 16 }}
            className="py-4 items-center"
          >
            <Text className="text-white font-bold text-lg">CONTINUE</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={check}
            disabled={ready === null}
            style={{ backgroundColor: ready === null ? colors.disabled : colors.primary, borderRadius: 16 }}
            className="py-4 items-center"
          >
            <Text className="text-white font-bold text-lg">CHECK</Text>
          </TouchableOpacity>
        )}
      </View>

      <Modal visible={confirmExit} transparent animationType="fade" onRequestClose={() => setConfirmExit(false)}>
        <View className="flex-1 justify-end" style={{ backgroundColor: 'rgba(0,0,0,0.35)' }}>
          <View className="bg-cream px-6 pt-6" style={{ borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: insets.bottom + 20 }}>
            <Text className="text-ink text-xl font-bold text-center mb-2">Quit this lesson?</Text>
            <Text style={{ color: colors.textSecondary }} className="text-center mb-6">Your progress in this lesson will be lost.</Text>
            <TouchableOpacity onPress={() => setConfirmExit(false)} style={{ backgroundColor: colors.primary, borderRadius: 16 }} className="py-4 items-center mb-3">
              <Text className="text-white font-bold text-lg">KEEP LEARNING</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setConfirmExit(false); onExit(); }} className="py-3 items-center">
              <Text style={{ color: colors.danger }} className="font-bold">QUIT</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
