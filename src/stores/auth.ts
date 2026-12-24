import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../services/supabase';
import { upsertProfile } from '../services/db';
import { clearQueueForUser } from '../services/offlineQueue';
import { signOutGoogle } from '../services/googleAuth';
import type { AuthChangeEvent, Session, Subscription } from '@supabase/supabase-js';

export type User = {
  id: string;
  name: string;
  email: string;
  photo?: string;
};

type AuthState = {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  setUser: (user: User) => void;
  setSession: (session: Session | null) => void;
  clearUser: () => Promise<void>;
  initialize: () => Promise<void>;
  cleanup: () => void;
};

let authSubscription: Subscription | null = null;

/** Google's photo arrives as `picture` or `avatar_url`, depending on the sign-in flow. */
function photoFromSession(session: Session): string | undefined {
  const meta = session.user.user_metadata;
  return meta?.picture || meta?.avatar_url || undefined;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  session: null,
  isLoading: true,

  setUser: (user) => set({ user }),

  setSession: (session) => set({ session }),

  clearUser: async () => {
    const uid = useAuthStore.getState().user?.id;
    if (supabase) {
      try {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
      } catch (e) {
        // Supabase keeps the saved session when the server can't be reached,
        // which would sign the user back in on next launch. Remove it ourselves.
        console.warn('Supabase sign-out failed, removing local session:', e);
        await AsyncStorage.removeItem(supabase.auth.storageKey);
      }
    }
    await signOutGoogle();
    set({ user: null, session: null });
    if (uid) await clearQueueForUser(uid);
  },

  cleanup: () => {
    if (authSubscription) {
      authSubscription.unsubscribe();
      authSubscription = null;
    }
  },

  initialize: async () => {
    try {
      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          set({
            session,
            user: {
              id: session.user.id,
              name: session.user.user_metadata?.name || 'User',
              email: session.user.email || '',
              photo: photoFromSession(session),
            },
          });
        }
      }
    } catch (e) {
      console.warn('Supabase session restore failed:', e);
    } finally {
      set({ isLoading: false });
    }

    if (!supabase) return;

    // Clean up existing subscription before creating new one
    if (authSubscription) {
      authSubscription.unsubscribe();
    }

    const { data } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      if (session) {
        const name = session.user.user_metadata?.name || 'User';
        const email = session.user.email || '';
        const photo = photoFromSession(session);
        set({
          session,
          user: { id: session.user.id, name, email, photo },
        });
        upsertProfile(session.user.id, name, email, photo);
      } else {
        set({ session: null, user: null });
      }
    });
    authSubscription = data.subscription;
  },
}));
