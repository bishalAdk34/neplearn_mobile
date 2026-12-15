import React from 'react';
import { Keyboard, Platform } from 'react-native';
import { useKeyboardInset } from '../src/hooks/useKeyboardInset';

// Ships with jest-expo, without type declarations.
const { act, create } = require('react-test-renderer');

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 24, bottom: 48, left: 0, right: 0 }),
}));

const originalOS = Platform.OS;
let listeners: Record<string, (e?: unknown) => void>;
let inset: number;
let tree: { unmount: () => void };

function Probe() {
  inset = useKeyboardInset();
  return null;
}

function mount(os: typeof Platform.OS) {
  Platform.OS = os;
  act(() => {
    tree = create(<Probe />);
  });
}

beforeEach(() => {
  listeners = {};
  jest.spyOn(Keyboard, 'addListener').mockImplementation(((name: string, cb: (e?: unknown) => void) => {
    listeners[name] = cb;
    return { remove: () => delete listeners[name] };
  }) as never);
});

afterEach(() => {
  act(() => tree.unmount());
  Platform.OS = originalOS;
  jest.restoreAllMocks();
});

describe('useKeyboardInset', () => {
  it('adds the navigation bar to the Android keyboard height, and resets on hide', () => {
    mount('android');
    expect(inset).toBe(0);
    act(() => listeners.keyboardDidShow({ endCoordinates: { height: 300 } }));
    expect(inset).toBe(348);
    act(() => listeners.keyboardDidHide());
    expect(inset).toBe(0);
  });

  it('stays 0 on iOS, where KeyboardAvoidingView does the work', () => {
    mount('ios');
    expect(listeners.keyboardDidShow).toBeUndefined();
    expect(inset).toBe(0);
  });
});
