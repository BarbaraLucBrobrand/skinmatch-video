# Writes the soundtrack: a calm ambient music bed plus a female voiceover (Microsoft Edge neural TTS).
#
#   public/audio/music.wav       music only
#   public/audio/voiceover.wav   voice only
#   public/audio/soundtrack.wav  both, music ducked under the voice, -14 LUFS (used by src/Video.tsx)
#
# Needs Python 3 with numpy, scipy, pyloudnorm and edge-tts (pip install numpy scipy pyloudnorm edge-tts),
# internet for the voice, and npm install done (ffmpeg comes with Remotion).
# Run from the project folder: python3 scripts/make-audio.py, then npm run render.

import asyncio
import subprocess
import tempfile
from pathlib import Path

import edge_tts
import numpy as np
import pyloudnorm
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
DUR = 1335 / 30  # TOTAL frames / FPS in src/theme.ts
N = int(round(SR * DUR))
OUT = Path('public/audio')

VOICE = 'en-GB-SoniaNeural'  # British, soft and calm; try en-US-AvaMultilingualNeural or en-US-JennyNeural
RATE = '+0%'  # slowing TTS down makes it sound more robotic

# (second the speech starts, text). Each line sits in its scene (see SCENES in src/theme.ts).
LINES = [
    (0.25, "Don't know your skin type? Most of us don't."),
    (3.3, 'Meet SkinMatch. Skincare that matches your skin.'),
    (7.2, 'Answer twelve quick questions about how your skin behaves.'),
    (12.5, 'We work out your skin type. No guessing.'),
    (17.6, 'Then get your morning and evening routine, picked within your budget.'),
    (24.4, 'Real products for your skin. And track your routine, every day.'),
    (29.4, 'Got a question? Ask SkinMatch. It knows your routine.'),
    (34.9, 'Then save your SkinMatch card, and share it with your friends.'),
    (40.6, 'Find your match, with SkinMatch.'),
]

rng = np.random.default_rng(7)


def ffmpeg(*args):
    subprocess.run(['npx', 'remotion', 'ffmpeg', '-v', 'error', '-y', *args], check=True)


def read_wav(path):
    sr, x = wavfile.read(path)
    assert sr == SR
    return x.astype(np.float64) / 32768


def write_wav(path, x):
    wavfile.write(path, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))


def lowpass(x, hz, order=4):
    return sosfilt(butter(order, hz, 'low', fs=SR, output='sos'), x, axis=0)


def smooth(env, attack, release):
    """One-pole follower with separate attack/release (seconds)."""
    a, r = np.exp(-1 / (SR * attack)), np.exp(-1 / (SR * release))
    out, y = np.empty_like(env), 0.0
    for i, v in enumerate(env):
        c = a if v > y else r
        y = c * y + (1 - c) * v
        out[i] = y
    return out


# ---------- voice ----------

async def tts(text, path):
    await edge_tts.Communicate(text, VOICE, rate=RATE).save(str(path))


def voiceover():
    vo = np.zeros(N)
    with tempfile.TemporaryDirectory() as tmp:
        for i, (start, text) in enumerate(LINES):
            mp3, wav = Path(tmp) / f'{i}.mp3', Path(tmp) / f'{i}.wav'
            asyncio.run(tts(text, mp3))
            ffmpeg('-i', str(mp3), '-ac', '1', '-ar', str(SR), str(wav))
            x = read_wav(wav)
            env = np.convolve(np.abs(x), np.ones(480) / 480, 'same')
            speech = np.where(env > 0.01)[0]
            x = x[max(0, speech[0] - 2400):speech[-1] + 4800]  # trim TTS padding, keep breaths
            at = int((start - 0.05) * SR)
            end = min(N, at + len(x))
            vo[at:end] += x[:end - at]
            print(f'  {start:5.2f}–{start + len(x) / SR - 0.15:5.2f} s  {text}')
            if at + len(x) > N:
                print('  ! line runs past the end of the video')
    # Keep it natural: gentle low cut, soften the codec's fizzy top end, then a small, short room
    # so the voice doesn't sound like it was recorded in a vacuum. No heavy compression.
    vo = vo - lowpass(vo, 80, 2)
    vo = vo - 0.35 * (vo - lowpass(vo, 6500, 2))
    t = np.arange(int(0.35 * SR)) / SR
    room = rng.standard_normal(len(t)) * np.exp(-t / 0.07)
    room = lowpass(room, 4000, 2)
    room[: int(0.012 * SR)] = 0
    room /= np.sqrt((room ** 2).sum())
    vo = vo + 0.12 * fftconvolve(vo, room)[:N]
    return vo / np.abs(vo).max() * 0.89


# ---------- music: 72 bpm, 13.4 bars = 44.5 s, D major, slow pad + soft bells ----------

BPM = 72
BEAT = 60 / BPM
BAR = 4 * BEAT
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

CHORDS = [  # (first bar, bars, MIDI notes)
    (0, 2, [50, 57, 61, 64, 66]),  # Dmaj9
    (2, 2, [47, 54, 57, 61, 62]),  # Bm9
    (4, 2, [43, 50, 54, 57, 59]),  # Gmaj9
    (6, 2, [45, 52, 55, 59, 62]),  # A9sus4
    (8, 2, [50, 57, 61, 64, 66]),  # Dmaj9
    (10, 2, [43, 50, 54, 57, 59]),  # Gmaj9
    (12, 1.6, [50, 57, 62, 64, 66, 69]),  # Dadd9, rings to the end
]


def reverb(x, seconds=3.2, decay=0.8, seed=1):
    r = np.random.default_rng(seed)
    t = np.arange(int(SR * seconds)) / SR
    ir = r.standard_normal((len(t), 2)) * np.exp(-t / decay)[:, None]
    ir = lowpass(ir, 5000)
    ir[: int(0.025 * SR)] = 0  # pre-delay
    ir /= np.sqrt((ir ** 2).sum(axis=0))
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    return np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in range(2)], 1)


def pad():
    out = np.zeros((N, 2))
    attack, release = 1.6, 2.4
    for bar, bars, notes in CHORDS:
        s = int(bar * BAR * SR)
        hold = bars * BAR
        n = min(N - s, int((hold + release) * SR))
        t = np.arange(n) / SR
        env = np.minimum(1, t / attack) * np.clip((hold + release - t) / release, 0, 1) ** 2
        for k, m in enumerate(notes):
            for side, cents in ((0, -5), (1, 4), (0, 1), (1, -2)):
                f = midi(m) * 2 ** (cents / 1200)
                ph = rng.uniform(0, 2 * np.pi)
                w = np.sin(2 * np.pi * f * t + ph) + 0.28 * np.sin(4 * np.pi * f * t + ph) + 0.08 * np.sin(6 * np.pi * f * t)
                out[s:s + n, side] += w * env * (0.7 if k == 0 else 0.45)
        sub = np.sin(2 * np.pi * midi(notes[0] - 12) * t) * env * 0.5
        out[s:s + n] += sub[:, None]
    out = lowpass(out, 1900)
    t = np.arange(N) / SR
    out *= (1 + 0.12 * np.sin(2 * np.pi * 0.11 * t))[:, None]  # slow breathing
    return out


def bells():
    out = np.zeros((N, 2))
    # Eighth-note slots per two-bar chord; index into the chord's upper notes, None = rest.
    pattern = [0, None, 2, None, 1, None, 3, None, 4, None, 2, 1, None, None, 3, None]
    for ci, (bar, bars, notes) in enumerate(CHORDS):
        upper = sorted({m + 12 for m in notes[1:]} | {m + 24 for m in notes[1:3]})
        slots = pattern if ci < len(CHORDS) - 1 else [0, None, 2, None, 4, None, None, None]
        for j, idx in enumerate(slots):
            if idx is None or (ci == 0 and j < 2):
                continue
            start = bar * BAR + j * BEAT / 2 + rng.normal(0, 0.008)
            s = int(start * SR)
            n = min(N - s, int(3.5 * SR))
            if n <= 0:
                continue
            t = np.arange(n) / SR
            f = midi(upper[idx % len(upper)])
            tone = (np.sin(2 * np.pi * f * t) * np.exp(-t / 1.1)
                    + 0.22 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.25)
                    + 0.08 * np.sin(2 * np.pi * 4.07 * f * t) * np.exp(-t / 0.12))
            tone *= np.minimum(1, t / 0.004) * rng.uniform(0.45, 0.75)
            pan = rng.uniform(-0.45, 0.45)
            out[s:s + n, 0] += tone * np.sqrt(0.5 - pan / 2)
            out[s:s + n, 1] += tone * np.sqrt(0.5 + pan / 2)
    return lowpass(out, 6000)


def air():
    """Very quiet, slowly swelling filtered noise – like a soft breeze behind everything."""
    x = rng.standard_normal((N, 2))
    x = sosfilt(butter(2, [300, 2500], 'band', fs=SR, output='sos'), x, axis=0)
    t = np.arange(N) / SR
    return x * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t - 1.2))[:, None]


def music():
    p, b, a = pad(), bells(), air()
    p, b, a = p / np.abs(p).max(), b / np.abs(b).max(), a / np.abs(a).max()
    mix = 0.75 * p + 0.30 * reverb(p, 3.5, 0.9, 1) + 0.28 * b + 0.35 * reverb(b, 3.2, 0.8, 2) + 0.03 * a
    t = np.arange(N) / SR
    fade = np.minimum(1, t / 0.8) * np.clip((DUR - t) / 2.2, 0, 1) ** 1.5
    mix *= fade[:, None]
    return mix / np.abs(mix).max() * 0.89


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    print('Voiceover:')
    vo = voiceover()
    print('Music…')
    mu = music()
    write_wav(OUT / 'voiceover.wav', np.stack([vo, vo], 1))
    write_wav(OUT / 'music.wav', mu)

    # Duck the music about 7 dB while she speaks, easing back up between lines.
    speaking = smooth((np.abs(vo) > 0.02).astype(float), 0.12, 0.7)
    duck = 1 - 0.55 * np.minimum(1, speaking * 1.5)
    mix = 0.27 * mu * duck[:, None] + 0.9 * np.stack([vo, vo], 1)

    meter = pyloudnorm.Meter(SR)
    for _ in range(3):
        mix *= 10 ** ((-14 - meter.integrated_loudness(mix)) / 20)
        # Soft limiter: pull the few voice peaks under -1.5 dBFS instead of turning everything down.
        over = np.abs(mix).max(axis=1) / 0.84
        reduce = smooth(np.maximum(over, 1), 0.0005, 0.12)
        mix /= np.maximum(reduce, over)[:, None]
    write_wav(OUT / 'soundtrack.wav', mix)
    print(f'Soundtrack: {meter.integrated_loudness(mix):.1f} LUFS, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS')


if __name__ == '__main__':
    main()
