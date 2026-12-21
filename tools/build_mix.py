#!/usr/bin/env python3
"""
Synthesizes public/mix.wav (52.0s @ 48kHz stereo) for "The Bridge That Walks Away",
mixing the real ElevenLabs Richard Hall voiceover (voice/voiceover.mp3, 51.49s) cleanly upfront
over the canal ambience, music-box bed, hydraulic Foley SFX, and pre-punch micro-ducks!
Target: Ricks Clips / Segment Zero loudness (-17.3 dB mean RMS, peak <= -1.2 dB).
"""
import math
import os
import subprocess
import tempfile
import wave
import numpy as np

SR = 48000
DUR = 52.0
N = int(SR * DUR)
t = np.arange(N, dtype=np.float64) / SR
rng = np.random.default_rng(2004)

def add(buf, sig, start_s, gain=1.0, pan=0.0):
    i0 = int(start_s * SR)
    i1 = min(N, i0 + len(sig))
    if i1 <= i0 or i0 < 0:
        return
    seg = sig[:i1 - i0] * gain
    gl = math.cos((pan + 1.0) * math.pi * 0.25)
    gr = math.sin((pan + 1.0) * math.pi * 0.25)
    buf[i0:i1, 0] += seg * gl
    buf[i0:i1, 1] += seg * gr

def env_exp(dur, decay=6.0, atk=0.004):
    n = int(dur * SR)
    x = np.arange(n, dtype=np.float64) / SR
    a = np.minimum(1.0, x / max(atk, 1e-4))
    return a * np.exp(-x * decay)

def lowpass(sig, cutoff_hz):
    rc = 1.0 / (2.0 * math.pi * cutoff_hz)
    dt = 1.0 / SR
    alpha = dt / (rc + dt)
    out = np.empty_like(sig)
    acc = 0.0
    for i in range(len(sig)):
        acc += alpha * (sig[i] - acc)
        out[i] = acc
    return out

def load_voiceover(path):
    if not os.path.exists(path):
        print(f"WARN: {path} not found — building SFX/music bed only.")
        return None
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp_wav = tf.name
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-i", path, "-ac", "2", "-ar", str(SR), "-sample_fmt", "s16", tmp_wav],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        with wave.open(tmp_wav, "rb") as wf:
            raw = wf.readframes(wf.getnframes())
        arr = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
        arr = arr.reshape(-1, 2)
        vo = np.zeros((N, 2), dtype=np.float64)
        L = min(N, arr.shape[0])
        vo[:L] = arr[:L]
        # Normalize voiceover cleanly upfront
        vrms = np.sqrt(np.mean(vo[:L] ** 2))
        if vrms > 1e-6:
            vo *= (10 ** (-17.8 / 20.0)) / vrms
        print(f"Loaded voiceover {path} ({L / SR:.2f}s @ 48kHz stereo)")
        return vo
    finally:
        if os.path.exists(tmp_wav):
            os.remove(tmp_wav)

def main():
    bed = np.zeros((N, 2), dtype=np.float64)

    # 1. Soft canal water & London breeze bed (subtle underneath voiceover!)
    noise = rng.standard_normal(N)
    water = lowpass(noise, 420.0) * 0.032
    breeze = lowpass(rng.standard_normal(N), 180.0) * 0.025
    lfo = 0.78 + 0.22 * np.sin(2.0 * math.pi * 0.22 * t)
    amb = (water + breeze) * lfo
    bed[:, 0] += amb
    bed[:, 1] += np.roll(amb, 1200)

    # 2. Sparse whimsical London music-box ostinato (D minor -> F major lift on reveal!)
    scale_minor = [293.66, 349.23, 392.00, 440.00, 523.25, 587.33]
    scale_major = [349.23, 440.00, 523.25, 587.33, 659.25, 698.46]
    beat = 0.36
    cur = 0.25
    step = 0
    while cur < DUR - 0.8:
        sc = scale_major if (22.9 <= cur < 30.0 or cur >= 45.65) else scale_minor
        freq = sc[(step * 3 + (step // 4)) % len(sc)]
        if 21.25 <= cur < 22.8:
            if step % 2 == 0:
                note = np.sin(2 * math.pi * (freq * 0.5) * np.arange(int(0.45 * SR)) / SR) * env_exp(0.45, 7.5, 0.005)
                add(bed, note, cur, 0.055, pan=math.sin(step) * 0.35)
        else:
            d = 0.55
            xt = np.arange(int(d * SR)) / SR
            tone = (np.sin(2 * math.pi * freq * xt) + 0.3 * np.sin(2 * math.pi * freq * 2.0 * xt)) * env_exp(d, 5.8, 0.004)
            add(bed, tone, cur, 0.052, pan=math.sin(step * 0.7) * 0.4)
        cur += beat
        step += 1

    # 3. Signature Foley & Hydraulic SFX Hits (synced to exact 52.0s voiceover cut list!)
    clunk_n = int(0.35 * SR)
    cx = np.arange(clunk_n) / SR
    clunk = (np.sin(2 * math.pi * 120 * cx) * 0.7 + rng.standard_normal(clunk_n) * 0.35) * env_exp(0.35, 16.0, 0.002)
    add(bed, clunk, 22.25, 0.34)

    hiss_n = int(0.9 * SR)
    hiss = rng.standard_normal(hiss_n) * env_exp(0.9, 3.2, 0.04)
    hiss = hiss - lowpass(hiss, 900.0) * 0.6
    add(bed, hiss, 22.75, 0.24)

    curl_n = int(5.2 * SR)
    kx = np.arange(curl_n) / SR
    f_sweep = 72.0 + 38.0 * (kx / 5.2)
    phase = 2 * math.pi * np.cumsum(f_sweep) / SR
    hum = (np.sin(phase) * 0.5 + np.sin(phase * 2.0) * 0.25) * np.minimum(1.0, kx / 0.3) * np.minimum(1.0, (5.2 - kx) / 0.35)
    add(bed, hum, 23.05, 0.09)

    ch_n = int(1.1 * SR)
    chx = np.arange(ch_n) / SR
    chime = (np.sin(2 * math.pi * 587.33 * chx) + 0.5 * np.sin(2 * math.pi * 880.0 * chx)) * env_exp(1.1, 3.2, 0.004)
    add(bed, chime, 28.25, 0.22)

    syn_n = int(4.0 * SR)
    sx = np.arange(syn_n) / SR
    sy = np.sin(2 * math.pi * (140 + 60 * sx / 4.0) * sx) * 0.06 * np.minimum(1.0, sx / 0.2) * np.minimum(1.0, (4.0 - sx) / 0.25)
    add(bed, sy, 30.05, 0.16)

    xr_n = int(0.8 * SR)
    xrx = np.arange(xr_n) / SR
    xrp = np.sin(2 * math.pi * (520 + 480 * (1 - np.exp(-xrx * 8))) * xrx) * env_exp(0.8, 4.5, 0.01)
    add(bed, xrp, 34.45, 0.18)

    hn_n = int(0.95 * SR)
    hx = np.arange(hn_n) / SR
    horn = (np.sin(2 * math.pi * 220 * hx) + 0.5 * np.sin(2 * math.pi * 277.18 * hx)) * np.minimum(1.0, hx / 0.08) * np.minimum(1.0, (0.95 - hx) / 0.18)
    add(bed, horn, 46.6, 0.15, pan=0.2)

    # Pre-punch 80ms micro-ducks on bed right before major reveals
    for duck_at in [22.25, 22.90, 28.25, 34.45, 45.65]:
        i0 = max(0, int((duck_at - 0.095) * SR))
        i1 = min(N, int((duck_at - 0.010) * SR))
        bed[i0:i1] *= 0.22

    # Mix voiceover cleanly upfront over ducked bed!
    vo = load_voiceover("voice/voiceover.mp3")
    if vo is not None:
        mix = vo + bed * 0.42
    else:
        mix = bed

    # Opening 0.12s ramp + clean tail fade
    fade_in = int(0.12 * SR)
    mix[:fade_in] *= np.linspace(0.25, 1.0, fade_in)[:, None]
    fade_out = int(0.30 * SR)
    mix[-fade_out:] *= np.linspace(1.0, 0.05, fade_out)[:, None]

    # Master to -17.3 dB mean RMS, peak capped safely <= -1.4 dB
    rms = np.sqrt(np.mean(mix ** 2))
    target_rms = 10 ** (-17.1 / 20.0)
    mix *= target_rms / max(rms, 1e-6)
    peak_cap = 10 ** (-1.4 / 20.0)
    mix = np.tanh(mix / (peak_cap * 1.15)) * peak_cap

    final_rms_db = 20 * math.log10(max(1e-9, np.sqrt(np.mean(mix ** 2))))
    final_peak_db = 20 * math.log10(max(1e-9, np.max(np.abs(mix))))

    os.makedirs("public", exist_ok=True)
    out_path = "public/mix.wav"
    pcm = np.clip(mix * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"Wrote {out_path} ({DUR:.1f}s stereo 48kHz) — RMS {final_rms_db:.2f} dB, Peak {final_peak_db:.2f} dB")

if __name__ == "__main__":
    main()
