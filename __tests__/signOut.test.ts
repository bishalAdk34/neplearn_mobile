import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { supabase } from '../src/services/supabase';
import { useAuthStore } from '../src/stores/auth';

jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: { configure: jest.fn(), signOut: jest.fn() },
}));

const KEY = 'sb-test-auth-token';
const signOut = jest.fn();

beforeEach(async () => {
  jest.clearAllMocks();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  (supabase as any).auth = { signOut, storageKey: KEY };
  (GoogleSignin.signOut as jest.Mock).mockResolvedValue(null);
  await AsyncStorage.setItem(KEY, 'session');
  useAuthStore.setState({ user: { id: 'u1', name: 'A', email: 'a@example.com' } });
});

afterEach(() => jest.restoreAllMocks());

const expectSignedOut = async () => {
  expect(useAuthStore.getState().user).toBeNull();
  expect(await AsyncStorage.getItem(KEY)).toBeNull();
  expect(GoogleSignin.signOut).toHaveBeenCalled();
};

test('removes the saved session when Supabase returns an error (offline)', async () => {
  signOut.mockResolvedValue({ error: new Error('Network request failed') });
  await useAuthStore.getState().clearUser();
  await expectSignedOut();
});

test('removes the saved session when Supabase throws', async () => {
  signOut.mockRejectedValue(new Error('boom'));
  await useAuthStore.getState().clearUser();
  await expectSignedOut();
});

test('still signs out when Google sign-out fails', async () => {
  signOut.mockResolvedValue({ error: null });
  (GoogleSignin.signOut as jest.Mock).mockRejectedValue(new Error('no play services'));
  await useAuthStore.getState().clearUser();
  expect(useAuthStore.getState().user).toBeNull();
});
