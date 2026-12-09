import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { JOURNEY_DAYS, buildJourneySteps } from '../data/beginnerJourney';

export type JourneyProgress = { cursors: Record<number, number>; completed: number[] };
const EMPTY: JourneyProgress = { cursors: {}, completed: [] };
export function nextJourneyDay(progress: JourneyProgress = EMPTY): number {
  return JOURNEY_DAYS.find(d => !progress.completed.includes(d.day))?.day ?? 7;
}

type JourneyState = {
  byUser: Record<string, JourneyProgress>;
  advance: (uid: string, day: number, expectedCursor: number) => boolean;
};

export const useJourneyStore = create<JourneyState>()(persist((set, get) => ({
  byUser: {},
  // Returns true only for the first completion, so replay cannot earn more XP.
  advance: (uid, day, expectedCursor) => {
    const lesson = JOURNEY_DAYS.find(d => d.day === day);
    const progress = get().byUser[uid] ?? EMPTY;
    if (!lesson || day !== nextJourneyDay(progress) || progress.completed.includes(day)) return false;
    const cursor = progress.cursors[day] ?? 0;
    if (cursor !== expectedCursor) return false;
    const next = cursor + 1;
    const finished = next === buildJourneySteps(lesson).length;
    set({ byUser: { ...get().byUser, [uid]: {
      cursors: { ...progress.cursors, [day]: next },
      completed: finished ? [...progress.completed, day] : progress.completed,
    } } });
    return finished;
  },
}), { name: 'nepali-beginner-journey', storage: createJSONStorage(() => AsyncStorage) }));
