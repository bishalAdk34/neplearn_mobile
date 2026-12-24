import { audioKey } from '../src/utils/audioKey';
import { collectAudioTexts } from '../src/data/audioTexts';
import { vocab } from '../src/data/vocabList';

const mockPlay = jest.fn(() => Promise.resolve());
const mockCreate = jest.fn();
const mockSpeechSpeak = jest.fn();

jest.mock('expo-av', () => ({
  Audio: {
    setAudioModeAsync: jest.fn(() => Promise.resolve()),
    Sound: { createAsync: (...args: unknown[]) => mockCreate(...args) },
  },
}));
jest.mock('expo-speech', () => ({
  getAvailableVoicesAsync: jest.fn(() => Promise.resolve([{ language: 'ne-NP' }, { language: 'en-US' }])),
  isSpeakingAsync: jest.fn(() => Promise.resolve(false)),
  stop: jest.fn(),
  speak: (...args: unknown[]) => mockSpeechSpeak(...args),
}));
jest.mock('../src/data/audioManifest', () => ({
  neAudio: { female: { 'नमस्ते': 42, 'पानी': 43 }, male: { 'नमस्ते': 52 } },
}));
jest.mock('../src/data/wordImages', () => ({ wordImages: { 163: 7 } }));

function fakeSound() {
  let cb: (s: unknown) => void = () => {};
  return {
    setOnPlaybackStatusUpdate: (fn: (s: unknown) => void) => { cb = fn; },
    playAsync: jest.fn(() => {
      mockPlay();
      cb({ isLoaded: true, didJustFinish: true });
      return Promise.resolve();
    }),
    setRateAsync: jest.fn(() => Promise.resolve()),
    stopAsync: jest.fn(() => Promise.resolve()),
    unloadAsync: jest.fn(() => Promise.resolve()),
  };
}

describe('audioKey', () => {
  it('collapses whitespace and trims', () => {
    expect(audioKey('  म   भात\nखान्छु ')).toBe('म भात खान्छु');
  });
  it('normalises Unicode so composed and decomposed forms match', () => {
    expect(audioKey('क़')).toBe(audioKey('क़'));
  });
});

describe('collectAudioTexts', () => {
  it('includes every vocab word, deduplicated and normalised', () => {
    const texts = collectAudioTexts();
    expect(new Set(texts).size).toBe(texts.length);
    vocab.forEach(w => expect(texts).toContain(audioKey(w.nepali)));
    texts.forEach(t => expect(t).toBe(audioKey(t)));
  });
});

describe('speak', () => {
  beforeEach(() => {
    mockPlay.mockClear();
    mockCreate.mockReset();
    mockSpeechSpeak.mockClear();
    mockCreate.mockImplementation(() => Promise.resolve({ sound: fakeSound() }));
  });

  it('plays the bundled clip when the text has one', async () => {
    const { speak } = require('../src/services/tts');
    await speak(' नमस्ते ', 'ne-NP');
    expect(mockCreate).toHaveBeenCalledWith(42, { shouldPlay: false });
    expect(mockPlay).toHaveBeenCalled();
    expect(mockSpeechSpeak).not.toHaveBeenCalled();
  });

  it('plays the voice chosen in settings, or the one passed in', async () => {
    const { speak } = require('../src/services/tts');
    const { useSettingsStore } = require('../src/stores/settings');
    useSettingsStore.setState({ ttsVoice: 'male' });
    try {
      await speak('नमस्ते', 'ne-NP');
      expect(mockCreate).toHaveBeenLastCalledWith(52, { shouldPlay: false });
      await speak('नमस्ते', 'ne-NP', { voice: 'female' });
      expect(mockCreate).toHaveBeenLastCalledWith(42, { shouldPlay: false });
      // No male clip: use the female one rather than the device voice.
      await speak('पानी', 'ne-NP');
      expect(mockCreate).toHaveBeenLastCalledWith(43, { shouldPlay: false });
    } finally {
      useSettingsStore.setState({ ttsVoice: 'female' });
    }
  });

  it('falls back to device TTS for text without a clip', async () => {
    const { speak } = require('../src/services/tts');
    await speak('यो नयाँ वाक्य हो', 'ne-NP');
    expect(mockCreate).not.toHaveBeenCalled();
    expect(mockSpeechSpeak).toHaveBeenCalled();
  });

  it('never uses a Nepali clip for English text', async () => {
    const { speak } = require('../src/services/tts');
    await speak('नमस्ते', 'en-US');
    expect(mockCreate).not.toHaveBeenCalled();
  });
});

describe('wordArtKind', () => {
  const { wordArtKind, toDevanagariNumeral } = require('../src/components/WordArt');
  const word = (id: number) => vocab.find(w => w.id === id)!;

  it('uses the bundled picture when one exists', () => {
    expect(wordArtKind(word(163))).toBe('picture'); // Dog
  });
  it('draws colours as swatches and numbers as numerals', () => {
    expect(wordArtKind(word(36))).toBe('swatch'); // Red
    expect(wordArtKind(word(19))).toBe('numeral'); // Four
    expect(toDevanagariNumeral(1000)).toBe('१०००');
  });
  it('shows nothing (not an emoji) for words without an honest picture', () => {
    expect(wordArtKind(word(5))).toBe('none'); // Yes
    expect(wordArtKind(word(83))).toBe('none'); // Tuesday
  });
});
