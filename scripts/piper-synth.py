"""Voices many strings with one Piper model load. Used by scripts/generate-audio.ts.

stdin: one JSON object per line: {"text": "...", "out": "/abs/path/clip.mp3"}
argv:  <model.onnx> <speaker_id> <length_scale>
Writes each clip as 48 kbps mono MP3 via ffmpeg and prints "ok <out>" per clip.
"""
import json
import subprocess
import sys
import tempfile
import wave
import os

from piper_tts import PiperVoice, SynthesisConfig

# Windows pipes default to a legacy code page, which would garble Devanagari.
sys.stdin.reconfigure(encoding="utf-8")

model, speaker, length = sys.argv[1], int(sys.argv[2]), float(sys.argv[3])
voice = PiperVoice.load(model)
cfg = SynthesisConfig(speaker_id=speaker, length_scale=length)

fd, tmp = tempfile.mkstemp(suffix=".wav")
os.close(fd)
try:
    for line in sys.stdin:
        if not line.strip():
            continue
        job = json.loads(line)
        with wave.open(tmp, "wb") as w:
            voice.synthesize_wav(job["text"], w, syn_config=cfg)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-ac", "1", "-b:a", "48k", job["out"]],
            check=True,
            stdin=subprocess.DEVNULL,  # or ffmpeg eats bytes of our job list
        )
        print("ok " + job["out"], flush=True)
finally:
    os.unlink(tmp)
