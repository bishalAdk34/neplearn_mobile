import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Bottom padding that keeps a full-height screen above the Android keyboard (0 when closed).
 *
 * With edge-to-edge on, Android no longer shrinks the window for the keyboard. React Native also
 * reports the keyboard height without the navigation bar, which the app draws behind, so the
 * bottom inset is added back. iOS returns 0: use KeyboardAvoidingView's `padding` behavior there.
 */
export function useKeyboardInset(): number {
  const { bottom } = useSafeAreaInsets();
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const show = Keyboard.addListener('keyboardDidShow', e => setHeight(e.endCoordinates.height));
    const hide = Keyboard.addListener('keyboardDidHide', () => setHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return height > 0 ? height + bottom : 0;
}
