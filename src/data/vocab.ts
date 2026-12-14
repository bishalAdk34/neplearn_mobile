import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PersistStorage } from 'zustand/middleware';
import { syncLearnWord, syncUnlearnWord, fetchLearnedWords } from '../services/db';
import { getQueue } from '../services/offlineQueue';
import { useSrsStore } from '../stores/srs';
import type { Word } from './vocabList';
import { vocab } from './vocabList';

export type { Word, Category } from './vocabList';
export { vocab, categories, CATEGORY_META } from './vocabList';

const asyncStorage: PersistStorage<VocabState> = {
  getItem: async (name) => {
    const val = await AsyncStorage.getItem(name);
    if (!val) return null;
    try {
      return JSON.parse(val);
    } catch {
      return null;
    }
  },
  setItem: async (name, value) => {
    await AsyncStorage.setItem(name, JSON.stringify(value));
  },
  removeItem: async (name) => {
    await AsyncStorage.removeItem(name);
  },
};

export type LearningGoal = 'travel' | 'culture' | 'business' | 'family';
export type LearningLevel = 'beginner' | 'intermediate' | 'advanced';

type VocabState = {
  learnedByUser: Record<string, number[]>;
  localXp: Record<string, number>;
  localStreak: Record<string, { current: number; longest: number; lastDate: string }>;
  completedLessons: Record<string, number>;
  learningGoal: LearningGoal | null;
  learningLevel: LearningLevel | null;
  userName: string | null;
  onboardingDone: boolean;
  setLearningGoal: (goal: LearningGoal) => void;
  setLearningLevel: (level: LearningLevel) => void;
  setUserName: (name: string) => void;
  completeOnboarding: () => void;
  learnWord: (userId: string, id: number) => void;
  unlearnWord: (userId: string, id: number) => void;
  isLearned: (userId: string, id: number) => boolean;
  toggleLearned: (userId: string, id: number) => void;
  getLearned: (userId: string) => number[];
  syncFromCloud: (userId: string) => Promise<boolean>;
  addLocalXp: (userId: string, amount: number) => void;
  getLocalXp: (userId: string) => number;
  addLocalStreak: (userId: string) => void;
  getLocalStreak: (userId: string) => { current: number; longest: number };
  incrementCompletedLessons: (userId: string) => void;
  getCompletedLessons: (userId: string) => number;
};

export const useVocabStore = create<VocabState>()(
  persist(
    (set, get) => ({
      learnedByUser: {},
      localXp: {},
      localStreak: {},
      completedLessons: {},
      learningGoal: null,
      learningLevel: null,
      userName: null,
      onboardingDone: false,
      setLearningGoal: (goal) => set({ learningGoal: goal }),
      setLearningLevel: (level) => set({ learningLevel: level }),
      setUserName: (name) => set({ userName: name.trim() || null }),
      completeOnboarding: () => set({ onboardingDone: true }),
      learnWord: (userId, id) => {
        const userLearned = get().learnedByUser[userId] || [];
        if (userLearned.includes(id)) return;
        set({ learnedByUser: { ...get().learnedByUser, [userId]: [...userLearned, id] } });
        syncLearnWord(userId, id);
        useSrsStore.getState().seedWord(userId, id);
      },
      unlearnWord: (userId, id) => {
        const userLearned = get().learnedByUser[userId] || [];
        set({ learnedByUser: { ...get().learnedByUser, [userId]: userLearned.filter(l => l !== id) } });
        syncUnlearnWord(userId, id);
      },
      isLearned: (userId, id) => (get().learnedByUser[userId] || []).includes(id),
      toggleLearned: (userId, id) => {
        const userLearned = get().learnedByUser[userId] || [];
        if (userLearned.includes(id)) {
          set({ learnedByUser: { ...get().learnedByUser, [userId]: userLearned.filter(l => l !== id) } });
          syncUnlearnWord(userId, id);
        } else {
          set({ learnedByUser: { ...get().learnedByUser, [userId]: [...userLearned, id] } });
          syncLearnWord(userId, id);
          useSrsStore.getState().seedWord(userId, id);
        }
      },
      getLearned: (userId) => get().learnedByUser[userId] || [],
      syncFromCloud: async (userId) => {
        let cloudIds: number[];
        try {
          cloudIds = await fetchLearnedWords(userId);
        } catch (e) {
          // Fetch failed (network blip, RLS hiccup, etc) — keep local state as-is
          // instead of overwriting it with an empty set.
          console.warn('syncFromCloud (learned words) failed, keeping local state:', e);
          return false;
        }
        // Cloud is authoritative (so unlearns propagate across devices), but any
        // learn/unlearn still sitting in the offline queue hasn't reached the cloud
        // yet — keep those local intents so we don't clobber an in-flight change.
        const queue = await getQueue();
        const pendingLearn = new Set<number>();
        const pendingUnlearn = new Set<number>();
        for (const op of queue) {
          if (op.payload.userId !== userId || op.payload.wordId === undefined) continue;
          if (op.type === 'LEARN_WORD') pendingLearn.add(op.payload.wordId);
          if (op.type === 'UNLEARN_WORD') pendingUnlearn.add(op.payload.wordId);
        }
        const merged = new Set(cloudIds.filter(id => !pendingUnlearn.has(id)));
        for (const id of pendingLearn) merged.add(id);
        set({ learnedByUser: { ...get().learnedByUser, [userId]: [...merged] } });
        return true;
      },
      addLocalXp: (userId, amount) => {
        const current = get().localXp[userId] || 0;
        set({ localXp: { ...get().localXp, [userId]: current + amount } });
      },
      getLocalXp: (userId) => get().localXp[userId] || 0,
      addLocalStreak: (userId) => {
        const today = new Date().toISOString().split('T')[0];
        const existing = get().localStreak[userId];
        if (!existing) {
          set({ localStreak: { ...get().localStreak, [userId]: { current: 1, longest: 1, lastDate: today } } });
          return;
        }
        if (existing.lastDate === today) return;
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        const newCurrent = existing.lastDate === yesterdayStr ? existing.current + 1 : 1;
        const newLongest = Math.max(newCurrent, existing.longest);
        set({ localStreak: { ...get().localStreak, [userId]: { current: newCurrent, longest: newLongest, lastDate: today } } });
      },
      getLocalStreak: (userId) => {
        const s = get().localStreak[userId];
        return s ? { current: s.current, longest: s.longest } : { current: 0, longest: 0 };
      },
      incrementCompletedLessons: (userId) => {
        const current = get().completedLessons[userId] || 0;
        set({ completedLessons: { ...get().completedLessons, [userId]: current + 1 } });
      },
      getCompletedLessons: (userId) => get().completedLessons[userId] || 0,

    }),
    {
      name: 'nepali-vocab',
      storage: asyncStorage,
    }
  )
);

export const GUEST_ID = '__guest__';

const wordsByCategoryCache = new Map<string, Word[]>();
for (const word of vocab) {
  const list = wordsByCategoryCache.get(word.category);
  if (list) list.push(word);
  else wordsByCategoryCache.set(word.category, [word]);
}

export function getWordsByCategory(cat: string): Word[] {
  return wordsByCategoryCache.get(cat) || [];
}

export function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
