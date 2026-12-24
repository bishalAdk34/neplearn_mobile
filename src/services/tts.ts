import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';
import { useSettingsStore, TTS_RATES, type TtsVoice } from '../stores/settings';
import { neAudio } from '../data/audioManifest';
import { audioKey } from '../utils/audioKey';

const URL_PLAYBACK_TIMEOUT_MS = 15000;

function langCode(lang: string): string {
  return lang === 'ne-NP' ? 'ne' : 'en';
}

async function speakViaUrl(text: string, lang: string): Promise<void> {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${langCode(lang)}&q=${encodeURIComponent(text)}`;
  await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });

  let sound: Audio.Sound | null = null;
  try {
    const result = await Audio.Sound.createAsync(
      { uri: url },
      { shouldPlay: true }
    );
    sound = result.sound;

    await new Promise<void>((resolve) => {
      let settled = false;
      const settle = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        sound?.unloadAsync().catch(() => {});
        resolve();
      };

      const timer = setTimeout(settle, URL_PLAYBACK_TIMEOUT_MS);

      sound!.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          settle();
        } else if (!status.isLoaded && status.error) {
          console.warn('TTS playback error:', status.error);
          settle();
        }
      });
    });
  } catch (error) {
    if (sound) {
      await sound.unloadAsync().catch(() => {});
    }
    console.warn('TTS playback failed:', error);
  }
}

/** The bundled clip currently playing, so a new tap stops it instead of overlapping. */
let currentClip: Audio.Sound | null = null;

/**
 * Bundled pre-generated clip for this text, if scripts/generate-audio.ts made one.
 * Falls back to the female clip, which beats a robotic device voice.
 */
export function getBundledClip(text: string, voice: TtsVoice): number | undefined {
  const key = audioKey(text);
  return neAudio[voice]?.[key] ?? neAudio.female[key];
}

async function playBundled(asset: number, rate: number): Promise<void> {
  if (currentClip) {
    const prev = currentClip;
    currentClip = null;
    await prev.stopAsync().catch(() => {});
    await prev.unloadAsync().catch(() => {});
  }
  await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
  const { sound } = await Audio.Sound.createAsync(asset, { shouldPlay: false });
  currentClip = sound;
  if (rate !== 1) await sound.setRateAsync(rate, true).catch(() => {});
  await new Promise<void>((resolve) => {
    sound.setOnPlaybackStatusUpdate((status) => {
      if ((status.isLoaded && status.didJustFinish) || (!status.isLoaded && status.error)) {
        if (currentClip === sound) currentClip = null;
        sound.unloadAsync().catch(() => {});
        resolve();
      }
    });
    sound.playAsync().catch(() => resolve());
  });
}

export async function speak(
  text: string,
  lang: string = 'ne-NP',
  opts?: { rate?: number; voice?: TtsVoice }
): Promise<void> {
  const rate = opts?.rate ?? TTS_RATES[useSettingsStore.getState().ttsSpeed];

  if (lang === 'ne-NP') {
    const clip = getBundledClip(text, opts?.voice ?? useSettingsStore.getState().ttsVoice);
    if (clip !== undefined) {
      try {
        // TTS_RATES are tuned for robotic device voices (normal = 0.8). Clips are already
        // at a learner pace, so treat "normal" as 1x and scale the others relative to it.
        const clipRate = Math.min(2, Math.max(0.5, rate / TTS_RATES.normal));
        await playBundled(clip, clipRate);
        return;
      } catch (error) {
        console.warn('Bundled clip failed, falling back to TTS:', error);
      }
    }
  }

  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const hasLang = voices.some(v => v.language === lang);

    if (hasLang) {
      const isSpeaking = await Speech.isSpeakingAsync();
      if (isSpeaking) await Speech.stop();
      await Speech.speak(text, { language: lang, rate });
    } else {
      await speakViaUrl(text, lang);
    }
  } catch (error) {
    console.warn('TTS failed:', error);
  }
}
