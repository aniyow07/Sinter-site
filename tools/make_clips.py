"""Cut 16-bar demo clips from the Sinter library, locked to one tempo and key.

usage (in the Sinter-site folder; read a copy of the library, never the live one):
  uv run --no-project --with python-stretch --with soundfile --with numpy python -I tools/make_clips.py <copy of library.db> <library stems dir> public/audio
Each song: 16 bars from a chosen downbeat, stretched (Signalsmith) to exactly
16 bars at TARGET_BPM, shifted to TARGET (relative minor pitch class), every
stem with the same gain so the song's mix sits at one loudness. Writes
<out>/<id>/<stem>.mp3 and prints a manifest as JSON.
"""
import json, sqlite3, struct, subprocess, sys
from pathlib import Path

import numpy as np
import python_stretch as ps
import soundfile as sf

TARGET_BPM = 120.0
BARS = 16
TARGET = 6  # F# minor, as a minor-key pitch class
NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
STEMS = ["vocals", "drums", "bass", "other"]
RMS_DB = -18.0

# (library id, site id, title, where the clip starts in the song's own seconds, bars before that point)
PICKS = [
    (10, "hbfs", "Harder Better Faster Stronger", 51.0, 0),
    (12, "digital-love", "Digital Love", 62.0, 0),
    (17, "crescendolls", "Crescendolls", 54.0, 0),
    (14, "high-life", "High Life", 31.0, 0),
    (18, "aerodynamic", "Aerodynamic", 62.0, 0),
    (13, "too-long", "Too Long", 23.0, 0),
    (16, "voyager", "Voyager", 64.0, 0),
    (9, "face-to-face", "Face to Face", 106.0, 0),
    (3, "get-lucky", "Get Lucky", 50.0, 4),
    (11, "short-circuit", "Short Circuit", 31.0, 0),
]


def beats_of(db, sid):
    (data,) = db.execute("select data from beats where song_id=?", (sid,)).fetchone()
    nb, nd = struct.unpack_from("<II", data)
    beats = struct.unpack_from(f"<{nb}d", data, 8)
    downs = struct.unpack_from(f"<{nd}i", data, 8 + 8 * nb)
    return beats, downs


def main():
    db = sqlite3.connect(sys.argv[1])
    stems_dir, out = Path(sys.argv[2]), Path(sys.argv[3])
    manifest = []
    for sid, site_id, title, at, before in PICKS:
        h, = db.execute("select hash from songs where id=?", (sid,)).fetchone()
        key, tuning = db.execute("select key, tuning_cents from keys where song_id=?", (sid,)).fetchone()
        beats, downs = beats_of(db, sid)
        # the downbeat closest to `at`, then `before` bars earlier
        d = min(range(len(downs)), key=lambda i: abs(beats[downs[i]] - at)) - before
        b0 = downs[d]
        b1 = b0 + 4 * BARS
        t0, t1 = beats[b0], beats[b1]
        src_bpm = 60 * 4 * BARS / (t1 - t0)
        pc = (key // 2 + (0 if key % 2 else 9)) % 12  # major -> relative minor
        shift = ((TARGET - pc + 6) % 12) - 6
        semis = shift - tuning / 100.0

        audio, sr = {}, None
        for s in STEMS:
            x, sr = sf.read(stems_dir / h / f"{s}.flac", dtype="float32", always_2d=True)
            audio[s] = x.T
        pad = int(2.0 * sr)  # context either side so the stretcher has warmed up
        a0, a1 = int(t0 * sr), int(t1 * sr)
        speed = TARGET_BPM / src_bpm
        n_out = int(round(60 / TARGET_BPM * 4 * BARS * sr))
        cut = {}
        for s in STEMS:
            x = audio[s]
            lo, hi = max(0, a0 - pad), min(x.shape[1], a1 + pad)
            seg = np.ascontiguousarray(x[:, lo:hi])
            st = ps.Signalsmith.Stretch()
            st.preset(seg.shape[0], sr)
            st.setTimeFactor(speed)
            st.setTransposeSemitones(semis)
            y = st.process(seg)
            start = int(round((a0 - lo) / speed))
            y = y[:, start:start + n_out]
            if y.shape[1] < n_out:
                y = np.pad(y, ((0, 0), (0, n_out - y.shape[1])))
            cut[s] = y
        mix = sum(cut.values())
        rms = 20 * np.log10(np.sqrt(np.mean(mix ** 2)) + 1e-9)
        gain = 10 ** ((RMS_DB - rms) / 20)
        fade = int(0.004 * sr)
        ramp = np.linspace(0, 1, fade, dtype=np.float32)
        d_out = out / site_id
        d_out.mkdir(parents=True, exist_ok=True)
        for s in STEMS:
            y = cut[s] * gain
            y[:, :fade] *= ramp
            y[:, -fade:] *= ramp[::-1]
            wav = d_out / f"{s}.wav"
            sf.write(wav, np.clip(y, -1, 1).T, sr, subtype="PCM_16")
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-c:a", "libmp3lame", "-b:a", "128k",
                            str(d_out / f"{s}.mp3")], check=True)
            wav.unlink()
        peak = float(np.max(np.abs(mix * gain)))
        print(f"{title:32} start {t0:7.2f}s  {src_bpm:6.2f} -> {TARGET_BPM:.0f} BPM ({(speed - 1) * 100:+.1f}%)  "
              f"{NAMES[pc]}m {shift:+d} st  gain {20 * np.log10(gain):+.1f} dB  peak {peak:.2f}", file=sys.stderr)
        manifest.append({"id": site_id, "title": title, "start": round(t0, 2), "srcBpm": round(src_bpm, 2), "shift": shift})
    print(json.dumps(manifest, indent=2))


main()
