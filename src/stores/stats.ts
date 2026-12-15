import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { debouncedStorage } from '../utils/persistStorage';

export interface UserStats {
  /** Answers given in review sessions. */
  reviewAnswers: number;
  /** Sentence-builder exercises completed. */
  sentencesCompleted: number;
  /** Listening sessions completed. */
  listeningSessions: number;
  /** Grammar tip ids that have been read. */
  grammarRead: number[];
  /** Culture card ids that have been read. */
  cultureRead: number[];
  /** Dates (YYYY-MM-DD) where the daily XP goal was hit. */
  goalDays: string[];
}

const EMPTY_STATS: UserStats = {
  reviewAnswers: 0,
  sentencesCompleted: 0,
  listeningSessions: 0,
  grammarRead: [],
  cultureRead: [],
  goalDays: [],
};

type StatsState = {
  statsByUser: Record<string, UserStats>;
  getStats: (userId: string) => UserStats;
  incrementReviewAnswers: (userId: string) => void;
  incrementSentences: (userId: string, count?: number) => void;
  incrementListening: (userId: string) => void;
  markGrammarRead: (userId: string, tipId: number) => boolean;
  markCultureRead: (userId: string, cardId: number) => boolean;
  recordGoalDay: (userId: string, date: string) => void;
};

export const useStatsStore = create<StatsState>()(
  persist(
    (set, get) => {
      const update = (userId: string, patch: Partial<UserStats>) => {
        const current = get().statsByUser[userId] || EMPTY_STATS;
        set({
          statsByUser: { ...get().statsByUser, [userId]: { ...current, ...patch } },
        });
      };

      return {
        statsByUser: {},
        getStats: (userId) => get().statsByUser[userId] || EMPTY_STATS,
        incrementReviewAnswers: (userId) => {
          const s = get().statsByUser[userId] || EMPTY_STATS;
          update(userId, { reviewAnswers: s.reviewAnswers + 1 });
        },
        incrementSentences: (userId, count = 1) => {
          const s = get().statsByUser[userId] || EMPTY_STATS;
          update(userId, { sentencesCompleted: s.sentencesCompleted + count });
        },
        incrementListening: (userId) => {
          const s = get().statsByUser[userId] || EMPTY_STATS;
          update(userId, { listeningSessions: s.listeningSessions + 1 });
        },
        markGrammarRead: (userId, tipId) => {
          const s = get().statsByUser[userId] || EMPTY_STATS;
          if (s.grammarRead.includes(tipId)) return false;
          update(userId, { grammarRead: [...s.grammarRead, tipId] });
          return true;
        },
        markCultureRead: (userId, cardId) => {
          const s = get().statsByUser[userId] || EMPTY_STATS;
          const read = s.cultureRead || [];
          if (read.includes(cardId)) return false;
          update(userId, { cultureRead: [...read, cardId] });
          return true;
        },
        recordGoalDay: (userId, date) => {
          const s = get().statsByUser[userId] || EMPTY_STATS;
          if (s.goalDays.includes(date)) return;
          update(userId, { goalDays: [...s.goalDays, date] });
        },
      };
    },
    {
      name: 'nepali-stats',
      storage: debouncedStorage<StatsState>(),
    }
  )
);
