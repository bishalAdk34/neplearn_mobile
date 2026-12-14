/**
 * Canonical form of a Nepali string used to look up its pre-generated audio clip.
 * Shared by scripts/generate-audio.ts (which writes the manifest) and services/tts.ts
 * (which reads it), so both sides must agree exactly.
 */
export function audioKey(text: string): string {
  return text.normalize('NFC').replace(/\s+/g, ' ').trim();
}
