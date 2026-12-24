/**
 * Pre-generates natural Nepali voice clips for every fixed string in the app
 * (src/data/audioTexts.ts), and writes src/data/audioManifest.ts. There is one
 * set of clips per voice the user can pick in Settings: see SETS below.
 *
 *   npm run audio                       # voice new strings only, in every set
 *   npm run audio -- --set male         # only this set
 *   npm run audio -- --set female --voice piper:ne_NP-google-medium:5 --force   # redo a set, another speaker
 *   npm run audio -- --set female --voice ne-NP-HemkalaNeural --force           # redo a set with Microsoft
 *   npm run audio -- --check            # no synthesis: fail if any string has no clip
 *
 * Piper (default) runs offline on this machine. One-time setup (.piper/ is gitignored):
 *   python3 -m venv .piper/venv && .piper/venv/bin/pip install piper-tts==1.9.2
 *   (Windows: python -m venv .piper/venv, then .piper/venv/Scripts/pip)
 *   put ne_NP-google-medium.onnx and ne_NP-chitwan-medium.onnx, each with its .onnx.json, from
 *   https://huggingface.co/rhasspy/piper-voices (ne/ne_NP/<name>/medium) in .piper/voices/.
 *   Needs ffmpeg on PATH.
 *
 * Licenses: google is CC-BY-SA 4.0 (credited in app/about.tsx), chitwan is CC0.
 *
 * ne-NP-* voices use the free Edge "Read aloud" service via msedge-tts: no account, key or card.
 * It is unofficial, so if Microsoft changes it, update msedge-tts (npm i -D msedge-tts@latest).
 *
 * Human recordings: put <hash>.mp3 (same name as the AI clip) in assets/audio/ne-human/ (female)
 * or assets/audio/ne-male-human/ and re-run; the manifest then points at the human clip instead.
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { spawn } from 'child_process';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { collectAudioTexts } from '../src/data/audioTexts';

const ROOT = path.resolve(__dirname, '..');
const AUDIO_DIR = path.join(ROOT, 'assets/audio');
const MANIFEST = path.join(ROOT, 'src/data/audioManifest.ts');

/** Voice sets, keyed by TtsVoice (src/stores/settings.ts). `dir` is under assets/audio/. */
const SETS = {
  female: { dir: 'ne', voice: 'piper:ne_NP-google-medium:17' },
  male: { dir: 'ne-male', voice: 'piper:ne_NP-chitwan-medium:0' },
} as const;
type SetName = keyof typeof SETS;

/** Piper processes to run side by side. */
const PIPER_WORKERS = 3;

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const opt = (name: string, def: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};

/** Slightly slower than natural speech: easier for learners. The app's speed setting adjusts further. */
const RATE = opt('rate', '-10%');

export const clipName = (key: string) => crypto.createHash('sha1').update(key).digest('hex').slice(0, 10) + '.mp3';

const xmlEscape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

let tts: MsEdgeTTS | null = null;

async function connect(voice: string): Promise<MsEdgeTTS> {
  if (!tts) {
    tts = new MsEdgeTTS();
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  }
  return tts;
}

function disconnect() {
  try {
    tts?.close();
  } catch {}
  tts = null;
}

async function synthesizeOnce(text: string, voice: string): Promise<Buffer> {
  const client = await connect(voice);
  // toStream passes input through as SSML, so escape it.
  const { audioStream } = client.toStream(xmlEscape(text), { rate: RATE });
  const chunks: Buffer[] = [];
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timed out')), 30_000);
    audioStream.on('data', (c: Buffer) => chunks.push(c));
    audioStream.on('end', () => (clearTimeout(timer), resolve()));
    audioStream.on('error', err => (clearTimeout(timer), reject(err)));
  });
  const audio = Buffer.concat(chunks);
  if (audio.length === 0) throw new Error('empty audio');
  return audio;
}

async function synthesizeEdge(text: string, voice: string): Promise<Buffer> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await synthesizeOnce(text, voice);
    } catch (err) {
      disconnect(); // reconnect on the next try
      if (attempt >= 5) throw new Error(`Edge TTS failed for ${JSON.stringify(text)}: ${err}`);
      await new Promise(r => setTimeout(r, 1000 * 2 ** attempt));
    }
  }
}

/** Voices every text into its clip file in `dir` with one Piper process (the model loads once). */
async function synthesizePiper(todo: string[], voice: string, dir: string, onDone: () => void): Promise<void> {
  const [, model, speaker] = voice.split(':');
  const modelPath = path.join(ROOT, '.piper/voices', `${model}.onnx`);
  const python = path.join(ROOT, '.piper/venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
  for (const f of [python, modelPath]) {
    if (!fs.existsSync(f)) throw new Error(`Missing ${path.relative(ROOT, f)}: see the setup notes at the top of this script.`);
  }
  // RATE is an Edge-style percentage ("-10%" = 10% slower); Piper takes a phoneme-length multiplier.
  const lengthScale = 1 - parseFloat(RATE) / 100;
  const proc = spawn(python, ['-I', path.join(__dirname, 'piper-synth.py'), modelPath, speaker ?? '0', String(lengthScale)], {
    stdio: ['pipe', 'pipe', 'inherit'],
  });
  proc.stdout.setEncoding('utf8');
  let buf = '';
  proc.stdout.on('data', (c: string) => {
    buf += c;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      if (buf.slice(0, i).startsWith('ok ')) onDone();
      buf = buf.slice(i + 1);
    }
  });
  for (const t of todo) proc.stdin.write(JSON.stringify({ text: t, out: path.join(dir, clipName(t)) }) + '\n');
  proc.stdin.end();
  const code: number = await new Promise(r => proc.on('close', r));
  if (code !== 0) throw new Error(`Piper exited with code ${code}`);
}

/** Writes every set to the manifest; returns "set: text" for each string without a clip. */
function writeManifest(texts: string[]): string[] {
  const missing: string[] = [];
  const blocks = Object.entries(SETS).map(([name, { dir }]) => {
    const lines: string[] = [];
    for (const t of texts) {
      const file = clipName(t);
      const from = [`${dir}-human`, dir].find(d => fs.existsSync(path.join(AUDIO_DIR, d, file)));
      if (from) lines.push(`    ${JSON.stringify(t)}: require('../../assets/audio/${from}/${file}'),`);
      else missing.push(`${name}: ${t}`);
    }
    return `  ${name}: {\n${lines.join('\n')}\n  },\n`;
  });
  fs.writeFileSync(
    MANIFEST,
    `// GENERATED by scripts/generate-audio.ts: do not edit. Keys are the voice, then audioKey(text).\n` +
      `/* eslint-disable */\n` +
      `import type { TtsVoice } from '../stores/settings';\n\n` +
      `export const neAudio: Record<TtsVoice, Record<string, number>> = {\n${blocks.join('')}};\n`,
  );
  return missing;
}

async function voiceSet(name: SetName, texts: string[]): Promise<void> {
  const dir = path.join(AUDIO_DIR, SETS[name].dir);
  const voiceFile = path.join(dir, 'voice.json');
  const voice = opt('voice', SETS[name].voice);
  const force = flag('force');
  fs.mkdirSync(dir, { recursive: true });

  const prev = fs.existsSync(voiceFile) ? JSON.parse(fs.readFileSync(voiceFile, 'utf8')) : null;
  if (prev && (prev.voice !== voice || prev.rate !== RATE) && !force) {
    throw new Error(`Existing ${name} clips use ${prev.voice} @ ${prev.rate}. Pass --force to regenerate all with ${voice} @ ${RATE}.`);
  }
  if (force) {
    // Drop clips for strings that no longer exist, and everything when re-voicing.
    for (const f of fs.readdirSync(dir)) if (f.endsWith('.mp3')) fs.unlinkSync(path.join(dir, f));
  }

  const todo = texts.filter(t => !fs.existsSync(path.join(dir, clipName(t))));
  console.log(`${name}: ${texts.length} strings, ${todo.length} to voice with ${voice} @ ${RATE}`);
  if (todo.length > 0) {
    let done = 0;
    const progress = () => {
      done++;
      if (done % 100 === 0 || done === todo.length) console.log(`  ${done}/${todo.length}`);
    };
    if (voice.startsWith('piper:')) {
      const parts = Array.from({ length: PIPER_WORKERS }, (_, w) => todo.filter((_t, i) => i % PIPER_WORKERS === w));
      await Promise.all(parts.filter(p => p.length > 0).map(p => synthesizePiper(p, voice, dir, progress)));
    } else {
      for (const t of todo) {
        fs.writeFileSync(path.join(dir, clipName(t)), await synthesizeEdge(t, voice));
        progress();
        await new Promise(r => setTimeout(r, 150)); // be gentle with the free service
      }
      disconnect();
    }
  }
  fs.writeFileSync(voiceFile, JSON.stringify({ voice, rate: RATE }, null, 2) + '\n');
}

async function main() {
  const texts = collectAudioTexts();

  if (!flag('check')) {
    const only = opt('set', '');
    if (only && !(only in SETS)) throw new Error(`Unknown --set ${only}: use ${Object.keys(SETS).join(' or ')}.`);
    if (args.includes('--voice') && !only) throw new Error('--voice needs --set, so it only re-voices one set.');
    const names = only ? [only as SetName] : (Object.keys(SETS) as SetName[]);
    for (const name of names) await voiceSet(name, texts);
  }

  const missing = writeManifest(texts);
  const total = texts.length * Object.keys(SETS).length;
  console.log(`Manifest: ${total - missing.length}/${total} clips.`);
  if (missing.length) {
    console.error('Missing audio for:\n' + missing.map(m => '  ' + m).join('\n'));
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch(err => {
    console.error(err);
    process.exit(1);
  });
}
