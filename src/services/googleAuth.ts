import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { GOOGLE_CLIENT_ID } from '../config';

export function configureGoogleSignIn(): void {
  try {
    GoogleSignin.configure({
      webClientId: GOOGLE_CLIENT_ID,
      scopes: ['openid', 'profile', 'email'],
    });
  } catch (e) {
    console.warn('GoogleSignin configure failed.', e);
  }
}

/** Forgets the Google account so the next sign-in shows the account picker. Never throws. */
export async function signOutGoogle(): Promise<void> {
  // The sign-in screen may not have been opened since launch, and the native
  // module rejects signOut() until it has been configured.
  configureGoogleSignIn();
  try {
    await GoogleSignin.signOut();
  } catch (e) {
    console.warn('Google sign-out failed:', e);
  }
}
