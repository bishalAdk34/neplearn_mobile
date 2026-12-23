/**
 * Pre-generates a natural Nepali voice clip for every fixed string in the app
 * (src/data/audioTexts.ts), and writes src/data/audioManifest.ts.
 *
 *   npm run audio                       # voice new strings only (Piper, google voice, speaker 17)
 *   npm run audio -- --voice piper:ne_NP-google-medium:5 --force   # redo everything, another speaker
 *   npm run audio -- --voice ne-NP-HemkalaNeural --force           # redo everything with Microsoft
 *   npm run audio -- --check            # no synthesis: fail if any string has no clip
 *
 * Piper (default) runs offline on this machine. One-time setup (.piper/ is gitignored):
 *   python3 -m venv .piper/venv && .piper/venv/bin/pip install piper-tts==1.9.2
 *   put ne_NP-google-medium.onnx + .onnx.json from https://huggingface.co/rhasspy/piper-voices
 *   (ne/ne_NP/google/medium) in .piper/voices/. Needs ffmpeg on PATH.
 *
 * ne-NP-* voices use the free Edge "Read aloud" service via msedge-tts: no account, key or card.
 * It is unofficial, so if Microsoft changes it, update msedge-tts (npm i -D msedge-tts@latest).
 *
 * Human recordings: put <hash>.mp3 (same name as the AI clip) in assets/audio/ne-human/
 * and re-run; the manifest then points at the human clip instead.
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { spawn } from 'child_process';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { collectAudioTexts } from '../src/data/audioTexts';

const ROOT = path.resolve(__dirname, '..');
const AI_DIR = path.join(ROOT, 'assets/audio/ne');
const HUMAN_DIR = path.join(ROOT, 'assets/audio/ne-human');
const MANIFEST = path.join(ROOT, 'src/data/audioManifest.ts');
const VOICE_FILE = path.join(AI_DIR, 'voice.json');

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const opt = (name: string, def: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};

const VOICE = opt('voice', 'piper:ne_NP-google-medium:17');
/** Slightly slower than natural speech: easier for learners. The app's speed setting adjusts further. */
const RATE = opt('rate', '-10%');

export const clipName = (key: string) => crypto.createHash('sha1').update(key).digest('hex').slice(0, 10) + '.mp3';

const xmlEscape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

let tts: MsEdgeTTS | null = null;

async function connect(): Promise<MsEdgeTTS> {
  if (!tts) {
    tts = new MsEdgeTTS();
    await tts.setMetadata(VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  }
  return tts;
}

function disconnect() {
  try {
    tts?.close();
  } catch {}
  tts = null;
}

async function synthesizeOnce(text: string): Promise<Buffer> {
  const client = await connect();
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

async function synthesizeEdge(text: string): Promise<Buffer> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await synthesizeOnce(text);
    } catch (err) {
      disconnect(); // reconnect on the next try
      if (attempt >= 5) throw new Error(`Edge TTS failed for ${JSON.stringify(text)}: ${err}`);
      await new Promise(r => setTimeout(r, 1000 * 2 ** attempt));
    }
  }
}

/** Voices every text into its clip file with one Piper process (the model loads once). */
async function synthesizePiper(todo: string[], onDone: () => void): Promise<void> {
  const [, model, speaker] = VOICE.split(':');
  const modelPath = path.join(ROOT, '.piper/voices', `${model}.onnx`);
  const python = path.join(ROOT, '.piper/venv/bin/python');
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
  for (const t of todo) proc.stdin.write(JSON.stringify({ text: t, out: path.join(AI_DIR, clipName(t)) }) + '\n');
  proc.stdin.end();
  const code: number = await new Promise(r => proc.on('close', r));
  if (code !== 0) throw new Error(`Piper exited with code ${code}`);
}

function writeManifest(texts: string[]): string[] {
  const missing: string[] = [];
  const lines: string[] = [];
  for (const t of texts) {
    const file = clipName(t);
    let rel: string | null = null;
    if (fs.existsSync(path.join(HUMAN_DIR, file))) rel = `../../assets/audio/ne-human/${file}`;
    else if (fs.existsSync(path.join(AI_DIR, file))) rel = `../../assets/audio/ne/${file}`;
    if (rel) lines.push(`  ${JSON.stringify(t)}: require('${rel}'),`);
    else missing.push(t);
  }
  fs.writeFileSync(
    MANIFEST,
    `// GENERATED by scripts/generate-audio.ts: do not edit. Keys are audioKey(text).\n` +
      `/* eslint-disable */\n` +
      `export const neAudio: Record<string, number> = {\n${lines.join('\n')}\n};\n`,
  );
  return missing;
}

async function main() {
  const texts = collectAudioTexts();
  fs.mkdirSync(AI_DIR, { recursive: true });

  if (!flag('check')) {
    const prevVoice = fs.existsSync(VOICE_FILE) ? JSON.parse(fs.readFileSync(VOICE_FILE, 'utf8')) : null;
    const force = flag('force');
    if (prevVoice && (prevVoice.voice !== VOICE || prevVoice.rate !== RATE) && !force) {
      console.error(`Existing clips use ${prevVoice.voice} @ ${prevVoice.rate}. Pass --force to regenerate all with ${VOICE} @ ${RATE}.`);
      process.exit(1);
    }
    if (force) {
      // Drop clips for strings that no longer exist, and everything when re-voicing.
      for (const f of fs.readdirSync(AI_DIR)) if (f.endsWith('.mp3')) fs.unlinkSync(path.join(AI_DIR, f));
    }

    const todo = texts.filter(t => !fs.existsSync(path.join(AI_DIR, clipName(t))));
    console.log(`${texts.length} strings, ${todo.length} to voice with ${VOICE} @ ${RATE}`);
    let done = 0;
    const progress = () => {
      done++;
      if (done % 25 === 0 || done === todo.length) console.log(`  ${done}/${todo.length}`);
    };
    if (VOICE.startsWith('piper:')) {
      await synthesizePiper(todo, progress);
    } else {
      for (const t of todo) {
        fs.writeFileSync(path.join(AI_DIR, clipName(t)), await synthesizeEdge(t));
        progress();
        await new Promise(r => setTimeout(r, 150)); // be gentle with the free service
      }
      disconnect();
    }
    fs.writeFileSync(VOICE_FILE, JSON.stringify({ voice: VOICE, rate: RATE }, null, 2) + '\n');
  }

  const missing = writeManifest(texts);
  console.log(`Manifest: ${texts.length - missing.length}/${texts.length} strings have audio.`);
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
