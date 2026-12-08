import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { allLessons, units, getLessonIndex } from '../data/course/units';
import type { Lesson } from '../data/course/types';

export interface LessonRecord {
  bestAccuracy: number;
  completedAt: string;
  count: number;
}

type CourseState = {
  completedByUser: Record<string, Record<string, LessonRecord>>;
  completeLesson: (userId: string, lessonId: string, accuracy: number) => void;
  isCompleted: (userId: string, lessonId: string) => boolean;
  isUnlocked: (userId: string, lessonId: string) => boolean;
  /** First lesson not yet completed, or null when the whole course is done. */
  getCurrentLesson: (userId: string) => Lesson | null;
  getUnitProgress: (userId: string, unitId: string) => { done: number; total: number };
  resetCourse: (userId: string) => void;
};

export const useCourseStore = create<CourseState>()(
  persist(
    (set, get) => ({
      completedByUser: {},
      completeLesson: (userId, lessonId, accuracy) => {
        const user = get().completedByUser[userId] || {};
        const prev = user[lessonId];
        const record: LessonRecord = {
          bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
          completedAt: new Date().toISOString(),
          count: (prev?.count ?? 0) + 1,
        };
        set({ completedByUser: { ...get().completedByUser, [userId]: { ...user, [lessonId]: record } } });
      },
      isCompleted: (userId, lessonId) => !!get().completedByUser[userId]?.[lessonId],
      isUnlocked: (userId, lessonId) => {
        const idx = getLessonIndex(lessonId);
        if (idx < 0) return false;
        // Lessons unlock strictly in order: every earlier lesson must be complete.
        const done = get().completedByUser[userId] || {};
        for (let i = 0; i < idx; i++) {
          if (!done[allLessons[i].id]) return false;
        }
        return true;
      },
      getCurrentLesson: (userId) => {
        const done = get().completedByUser[userId] || {};
        return allLessons.find(l => !done[l.id]) ?? null;
      },
      getUnitProgress: (userId, unitId) => {
        const unit = units.find(u => u.id === unitId);
        if (!unit) return { done: 0, total: 0 };
        const done = get().completedByUser[userId] || {};
        return { done: unit.lessons.filter(l => done[l.id]).length, total: unit.lessons.length };
      },
      resetCourse: (userId) => {
        const next = { ...get().completedByUser };
        delete next[userId];
        set({ completedByUser: next });
      },
    }),
    {
      name: 'nepali-course',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ completedByUser: s.completedByUser }) as CourseState,
    },
  ),
);
