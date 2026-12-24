import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PersistStorage } from 'zustand/middleware';

export type TtsSpeed = 'slow' | 'normal' | 'fast';

/** Which set of bundled Nepali clips to play (keys of `neAudio`). */
export type TtsVoice = 'female' | 'male';

export type LearningDirection = 'en-to-ne' | 'ne-to-en';

export const TTS_RATES: Record<TtsSpeed, number> = {
  slow: 0.55,
  normal: 0.8,
  fast: 1.0,
};

type SettingsState = {
  ttsSpeed: TtsSpeed;
  ttsVoice: TtsVoice;
  /** The in-lesson voice tip (VoiceTip) was shown, or a voice was picked. */
  voiceTipSeen: boolean;
  dailyGoalXp: number;
  learningDirection: LearningDirection;
  setTtsSpeed: (speed: TtsSpeed) => void;
  setTtsVoice: (voice: TtsVoice) => void;
  markVoiceTipSeen: () => void;
  setDailyGoalXp: (xp: number) => void;
  setLearningDirection: (direction: LearningDirection) => void;
};

const asyncStorage: PersistStorage<SettingsState> = {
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

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ttsSpeed: 'normal',
      ttsVoice: 'female',
      voiceTipSeen: false,
      dailyGoalXp: 50,
      learningDirection: 'en-to-ne',
      setTtsSpeed: (speed) => set({ ttsSpeed: speed }),
      setTtsVoice: (voice) => set({ ttsVoice: voice, voiceTipSeen: true }),
      markVoiceTipSeen: () => set({ voiceTipSeen: true }),
      setDailyGoalXp: (xp) => set({ dailyGoalXp: xp }),
      setLearningDirection: (direction) => set({ learningDirection: direction }),
    }),
    {
      name: 'nepali-settings',
      storage: asyncStorage,
    }
  )
);
