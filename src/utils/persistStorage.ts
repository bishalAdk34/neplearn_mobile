import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PersistStorage, StorageValue } from 'zustand/middleware';

/**
 * AsyncStorage-backed zustand storage that coalesces writes.
 *
 * zustand's persist middleware calls setItem on every set(). Answering one
 * quiz question touches several stores, and each write used to JSON.stringify
 * the whole store on the JS thread right inside the tap handler. Here the
 * latest value per key is kept and written once the burst settles, off the
 * tap's frame. Pending writes are flushed when the app is backgrounded so
 * nothing is lost if the OS kills it.
 */
const WRITE_DELAY_MS = 400;

const pending = new Map<string, unknown>();
let timer: ReturnType<typeof setTimeout> | null = null;

function flush(): void {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  const entries = [...pending.entries()];
  pending.clear();
  for (const [name, value] of entries) {
    AsyncStorage.setItem(name, JSON.stringify(value)).catch((e) =>
      console.warn(`persist: failed to write ${name}:`, e)
    );
  }
}

AppState.addEventListener?.('change', (state) => {
  if (state !== 'active') flush();
});

export function debouncedStorage<S>(): PersistStorage<S> {
  return {
    getItem: async (name) => {
      if (pending.has(name)) return pending.get(name) as StorageValue<S>;
      const val = await AsyncStorage.getItem(name);
      if (!val) return null;
      try {
        return JSON.parse(val) as StorageValue<S>;
      } catch {
        return null;
      }
    },
    setItem: (name, value) => {
      pending.set(name, value);
      if (!timer) timer = setTimeout(flush, WRITE_DELAY_MS);
    },
    removeItem: async (name) => {
      pending.delete(name);
      await AsyncStorage.removeItem(name);
    },
  };
}
