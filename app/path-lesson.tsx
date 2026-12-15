import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useGlobalSearchParams, useRouter } from 'expo-router';
import LessonPlayer from '../src/components/LessonPlayer';
import { getLesson } from '../src/data/course/units';
import { useAuthStore } from '../src/stores/auth';
import { useCourseStore } from '../src/stores/course';
import { GUEST_ID } from '../src/data/vocab';
import { colors } from '../src/theme';

export default function PathLessonScreen() {
  const router = useRouter();
  const params = useGlobalSearchParams();
  const id = typeof params.id === 'string' ? params.id : '';
  const uid = useAuthStore(s => s.user?.id) || GUEST_ID;
  const lesson = getLesson(id);
  const unlocked = useCourseStore(s => s.isUnlocked(uid, id));

  const leave = () => (router.canGoBack() ? router.back() : router.dismissTo('/'));

  if (!lesson || !unlocked) {
    return (
      <View className="flex-1 bg-cream items-center justify-center px-6">
        <Text style={{ fontSize: 48 }}>🔒</Text>
        <Text className="text-ink text-lg font-bold mt-3 mb-6 text-center">
          {lesson ? 'Finish the earlier lessons to unlock this one.' : 'Lesson not found.'}
        </Text>
        <TouchableOpacity onPress={leave} style={{ backgroundColor: colors.primary, borderRadius: 16 }} className="px-8 py-3">
          <Text className="text-white font-bold">Back to path</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return <LessonPlayer key={lesson.id} lesson={lesson} uid={uid} onExit={leave} onDone={() => router.dismissTo('/')} />;
}
