# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/claude-code) when working with code in this repository.

## Project

NepLearn — Expo SDK 54 React Native app (iOS/Android/Web) for learning Nepali vocabulary.

## Commands

```sh
npm start          # expo dev server
npm run android    # expo run:android
npm run ios        # expo run:ios
npm run web        # expo start --web
npm test           # jest (jest-expo preset)
npm run typecheck  # tsc --noEmit
```

No lint script exists. Tests live in `__tests__/`; `jest.setup.js` mocks AsyncStorage and the Supabase client (created at import time, needs env config).

## Architecture

### Entry & Routing
- `index.ts` → imports `react-native-gesture-handler` first, then `expo-router/entry`.
- expo-router file-based routing under `app/`. All screens use `headerShown: false`.
- Route params read via `useGlobalSearchParams` (not `useLocalSearchParams`).
- Custom animated `SplashScreen` component renders before the Stack in `app/_layout.tsx`.

### State (Zustand + AsyncStorage persistence)
- Stores live in two places: `src/stores/` (auth, srs, stats, mistakes, settings) and `src/data/vocab.ts` (`useVocabStore` — learned words + the vocab dataset itself).
- Guest mode: `GUEST_ID = '__guest__'`. Every feature works local-only without auth; guest users skip all cloud ops.

### Services (`src/services/`)
- `supabase.ts` — Supabase client.
- `db.ts` — cloud CRUD: learned words, journal entries, XP, streaks; queues writes when offline.
- `ai.ts` — Gemini integration, "Aama" tutor persona, offline-aware.
- `tts.ts` — for `ne-NP`, plays the bundled pre-generated clip from `src/data/audioManifest.ts` (looked up by the `ttsVoice` setting, then `audioKey(text)`); otherwise `expo-speech`, then the Google TTS URL via `expo-av`.
- `network.ts` — `expo-network` wrapper with listener pattern.
- `offlineQueue.ts` + `syncManager.ts` — offline-first write path (below).

### Offline-first
- `NetworkProvider` wraps the app in `app/_layout.tsx`; components use `useNetworkState()`.
- Write ops queue to AsyncStorage key `nepali-offline-queue` when offline.
- `SyncManager` replays the queue FIFO on reconnect, max 3 retries per op.

### Backend (Supabase)
- Tables: `profiles`, `user_learned_words`, `user_streaks`, `user_xp`, `journal_entries`, `ai_chat_history`. `get_total_xp` RPC for XP sums.
- Learned words sync bidirectionally (local → cloud on learn/unlearn; cloud → local on app start via `syncFromCloud`).
- Auth: Google Sign-In (`@react-native-google-signin`) idToken → `supabase.auth.signInWithIdToken`.

### Styling
NativeWind (Tailwind for RN) via `className`. Custom colors in `tailwind.config.js`: `cream` #FBF9F4 (screen backgrounds), `brand` #800816 (maroon — titles, buttons), `ink` #4A1942 (plum — body text), `line` #E5D5D0 (borders), `accent` #6366F1 (indigo, rarely used). `global.css` imported in `app/_layout.tsx`.

### App icon & splash
- Icon is a Nepal-flag kite on cream. Source: `docs/kite-logo.png`; `node scripts/build-app-icons.js` generates `assets/icon.png`, `adaptive-icon.png`, `favicon.png`; `node scripts/preview-adaptive-icon.js` previews launcher masks.
- `adaptiveIcon.backgroundColor` in `app.config.js` must match the source's background (#FBF7EF).
- `src/components/SplashScreen.tsx` uses the theme colors above plus the kite's crimson #DC143C.

### Word audio & pictures (generated, bundled)
- Audio: `npm run audio` voices every string from `src/data/audioTexts.ts` with Piper TTS, offline, once per voice set (`SETS` in the script): `female` (`ne_NP-google-medium` speaker 17 → `assets/audio/ne/`) and `male` (`ne_NP-chitwan-medium` → `assets/audio/ne-male/`). Users pick one in Settings (`ttsVoice`). Helper `scripts/piper-synth.py`, venv + models in gitignored `.piper/`, setup steps at the top of `scripts/generate-audio.ts`, needs ffmpeg. Regenerates `src/data/audioManifest.ts`. `--set male` limits a run to one set. `--voice ne-NP-…Neural` still uses Microsoft's Edge read-aloud voices via `msedge-tts`; changing voice needs `--set` and `--force`. `npm run audio -- --check` fails if any string lacks a clip. Run it after adding Nepali text to data files. A clip with the same name in `assets/audio/ne-human/` or `ne-male-human/` overrides the AI clip.
- Pictures: `npm run images:fetch` (Pixabay candidates from `scripts/word-images/queries.json` → `output/word-images/review.html`), pick and export to `scripts/word-images/picks.json`, then `npm run images:build` → `assets/words/<id>.webp` + `src/data/wordImages.ts`.
- Never edit the generated manifests by hand. API keys for these scripts live in `.env` and must not be added to `app.config.js`.

### Config
- Flow: `.env` → `app.config.js` (`process.env` → `expo.extra`) → `src/config.ts` (reads via `expo-constants`).
- Required keys listed in `.env.example`: Google OAuth client IDs, Supabase URL/anon key, Gemini API key.
- Path alias: `@/*` → project root (e.g. `import { vocab } from '@/src/data/vocab'`).

### Guided course (home screen path)
- Content: `src/data/course/` — `units.ts` (units → lessons, ordered), `sentences.ts`, `script.ts` (Devanagari letters). Lessons reference vocab by `Word.id`. Lesson ids are persisted progress keys: never rename or reuse them.
- `src/utils/lessonBuilder.ts` turns a lesson into ~10–20 mixed exercises (intro, mcq, match, listenType, build, fillBlank). Pure + seedable (`seededRng`).
- `src/components/LessonPlayer.tsx` (route `app/path-lesson.tsx?id=`) runs them: wrong answers requeue, SRS sees first attempts only, XP = 20 × first-try correct, new words → `learnWord` on finish.
- Exercise widgets in `src/components/exercises/` are presentational: `{exercise, checked, onReady(correct|null)}`.
- Progress: `useCourseStore` (`src/stores/course.ts`), local-only, lessons unlock strictly in order.
- Content is drafted with `reviewed: false`; `node scripts/export-course.js` writes `docs/course-review.md` for native-speaker review.

## Domain Notes

- XP: lesson +20/correct, quiz +15/correct, journal +25/save, echo practice +30/complete. Streak auto-updates on any XP-earning activity; resets on missed day.
- Quiz caps at 10 questions per session; correct answers auto-mark words as learned via `learnWord`.
- Word pictures: always render via `src/components/WordArt.tsx` (bundled illustration, colour swatch, Devanagari numeral, or nothing). Never show `Word.image` emojis on word screens. The pure vocab data lives in `src/data/vocabList.ts` (re-exported by `vocab.ts`) so Node scripts can import it.
- Category metadata (emoji, color) lives in `CATEGORY_META` in `src/data/vocab.ts`, shared by all screens.

## See Also

`AGENTS.md` has more detailed specs. **Caveats:** its env/config section is outdated — it claims no env files are used and that the Gemini key is hardcoded in `src/config.ts`; current code reads all keys from `.env` via `app.config.js` → `expo-constants`. Its category-metadata-duplication note is also outdated (now shared via `CATEGORY_META` in `src/data/vocab.ts`).
