import React from 'react';
import { TouchableOpacity } from 'react-native';
import VoiceTip from '../src/components/VoiceTip';
import { GUEST_ID } from '../src/data/vocab';
import { useAuthStore } from '../src/stores/auth';
import { useCourseStore } from '../src/stores/course';
import { useSettingsStore } from '../src/stores/settings';

// Ships with jest-expo, without type declarations.
const { act, create } = require('react-test-renderer');

const mockSpeak = jest.fn();
jest.mock('../src/services/tts', () => ({ speak: (...args: unknown[]) => mockSpeak(...args) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('@react-native-google-signin/google-signin', () => ({ GoogleSignin: {} }));

let tree: any;
const render = () => act(() => { tree = create(<VoiceTip text="पानी" />); });
const unmount = () => act(() => tree.unmount());
const press = (label: string) =>
  act(() => tree.root.findAllByType(TouchableOpacity).find((b: any) => b.props.accessibilityLabel === label).props.onPress());
const finishedLessons = (n: number) =>
  useCourseStore.setState({
    completedByUser: { [GUEST_ID]: Object.fromEntries(Array.from({ length: n }, (_, i) => [`l${i}`, {}])) },
  } as any);

beforeEach(() => {
  mockSpeak.mockClear();
  useAuthStore.setState({ user: null });
  useSettingsStore.setState({ ttsVoice: 'female', voiceTipSeen: false });
  finishedLessons(1);
});

test('stays hidden, and unspent, during the first lesson', () => {
  finishedLessons(0);
  render();
  expect(tree.toJSON()).toBeNull();
  unmount();
  expect(useSettingsStore.getState().voiceTipSeen).toBe(false);
});

test('shows once: moving on without picking counts as seen', () => {
  render();
  expect(tree.toJSON()).not.toBeNull();
  unmount();
  render();
  expect(tree.toJSON()).toBeNull();
  unmount();
});

test('picking a voice saves it, plays the word and keeps the card open', () => {
  render();
  press('Man voice');
  expect(useSettingsStore.getState().ttsVoice).toBe('male');
  expect(mockSpeak).toHaveBeenCalledWith('पानी', 'ne-NP', { voice: 'male' });
  expect(tree.toJSON()).not.toBeNull();
  unmount();
});

test('the close button hides it for good', () => {
  render();
  press('Close tip');
  expect(tree.toJSON()).toBeNull();
  expect(useSettingsStore.getState().voiceTipSeen).toBe(true);
  unmount();
});

test('never shows if a voice was already chosen in Settings', () => {
  useSettingsStore.getState().setTtsVoice('male');
  render();
  expect(tree.toJSON()).toBeNull();
  unmount();
});
