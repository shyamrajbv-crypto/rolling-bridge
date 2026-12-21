#!/usr/bin/env python3
"""
Synthesizes public/mix.wav for "The Bridge That Walks Away" (58.0s @ 48kHz stereo).
Targets Ricks Clips / Segment Zero loudness specs:
  - Mean RMS: ~ -17.3 dB
  - Peak: -1.5 to -2.2 dB
  - 0.25s lead-in fade-up
  - 60-120ms pre-punch micro-ducks right before big SFX reveals (lever clunk, steam flash wipe, octagon lock, X-ray pop, sunset finale)
Drop your real ElevenLabs voice take at voice/voice_tight.wav later and mix it directly over this bed!
"""
import math
import os
import struct
import wave
import numpy as np

SR = 48000
DUR = 44.0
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
    # Simple one-pole IIR lowpass (fast, clean, zero scipy dependency)
    rc = 1.0 / (2.0 * math.pi * cutoff_hz)
    dt = 1.0 / SR
    alpha = dt / (rc + dt)
    out = np.empty_like(sig)
    acc = 0.0
    for i in range(len(sig)):
        acc += alpha * (sig[i] - acc)
        out[i] = acc
    return out

def main():
    mix = np.zeros((N, 2), dtype=np.float64)

    # 1. Soft canal water & London breeze bed (continuous — zero dead air!)
    noise = rng.standard_normal(N)
    water = lowpass(noise, 420.0) * 0.055
    breeze = lowpass(rng.standard_normal(N), 180.0) * 0.045
    lfo = 0.78 + 0.22 * np.sin(2.0 * math.pi * 0.22 * t)
    bed = (water + breeze) * lfo
    mix[:, 0] += bed
    mix[:, 1] += np.roll(bed, 1200)

    # 2. Sparse whimsical London music-box / glockenspiel ostinato (D minor -> F major lift on reveal!)
    scale_minor = [293.66, 349.23, 392.00, 440.00, 523.25, 587.33]
    scale_major = [349.23, 440.00, 523.25, 587.33, 659.25, 698.46]
    beat = 0.36
    cur = 0.25
    step = 0
    while cur < DUR - 0.8:
        sc = scale_major if (26.0 <= cur < 32.5 or cur >= 51.5) else scale_minor
        freq = sc[(step * 3 + (step // 4)) % len(sc)]
        if cur >= 22.1 and cur < 25.8:
            # Thin tension before button press
            if step % 2 == 0:
                note = np.sin(2 * math.pi * (freq * 0.5) * np.arange(int(0.45 * SR)) / SR) * env_exp(0.45, 7.5, 0.005)
                add(mix, note, cur, 0.08, pan=math.sin(step) * 0.35)
        else:
            d = 0.55
            xt = np.arange(int(d * SR)) / SR
            tone = (np.sin(2 * math.pi * freq * xt) + 0.35 * np.sin(2 * math.pi * freq * 2.0 * xt)) * env_exp(d, 5.8, 0.004)
            add(mix, tone, cur, 0.085, pan=math.sin(step * 0.7) * 0.4)
        cur += beat
        step += 1

    # 3. Signature Foley & Hydraulic SFX Hits (synced to exact 44.0s cut list!)
    # Lever clunk at 18.65s
    clunk_n = int(0.35 * SR)
    cx = np.arange(clunk_n) / SR
    clunk = (np.sin(2 * math.pi * 120 * cx) * 0.7 + rng.standard_normal(clunk_n) * 0.35) * env_exp(0.35, 16.0, 0.002)
    add(mix, clunk, 18.65, 0.55)

    # Big Hydraulic Hiss + Cream Steam Flash Wipe at 19.20s
    hiss_n = int(0.9 * SR)
    hiss = rng.standard_normal(hiss_n) * env_exp(0.9, 3.2, 0.04)
    hiss = hiss - lowpass(hiss, 900.0) * 0.6
    add(mix, hiss, 19.05, 0.38)

    # Hydraulic servo hum during 8-segment octagon curl (19.35 -> 23.75s)
    curl_n = int(4.4 * SR)
    kx = np.arange(curl_n) / SR
    f_sweep = 72.0 + 38.0 * (kx / 4.4)
    phase = 2 * math.pi * np.cumsum(f_sweep) / SR
    hum = (np.sin(phase) * 0.5 + np.sin(phase * 2.0) * 0.25) * np.minimum(1.0, kx / 0.3) * np.minimum(1.0, (4.4 - kx) / 0.35)
    add(mix, hum, 19.35, 0.14)

    # Satisfying metallic octagon lock chime at 23.75s
    ch_n = int(1.1 * SR)
    chx = np.arange(ch_n) / SR
    chime = (np.sin(2 * math.pi * 587.33 * chx) + 0.5 * np.sin(2 * math.pi * 880.0 * chx)) * env_exp(1.1, 3.2, 0.004)
    add(mix, chime, 23.75, 0.34)

    # Syringe hydraulic pulse in S5A (25.15 - 28.55s)
    syn_n = int(3.4 * SR)
    sx = np.arange(syn_n) / SR
    sy = np.sin(2 * math.pi * (140 + 60 * sx / 3.4) * sx) * 0.08 * np.minimum(1.0, sx / 0.2) * np.minimum(1.0, (3.4 - sx) / 0.25)
    add(mix, sy, 25.15, 0.25)

    # X-ray sci-fi shimmer pop at 28.85s
    xr_n = int(0.8 * SR)
    xrx = np.arange(xr_n) / SR
    xrp = np.sin(2 * math.pi * (520 + 480 * (1 - np.exp(-xrx * 8))) * xrx) * env_exp(0.8, 4.5, 0.01)
    add(mix, xrp, 28.85, 0.26)

    # Distant narrowboat horn toot in golden-hour finale (39.1s)
    hn_n = int(0.95 * SR)
    hx = np.arange(hn_n) / SR
    horn = (np.sin(2 * math.pi * 220 * hx) + 0.5 * np.sin(2 * math.pi * 277.18 * hx)) * np.minimum(1.0, hx / 0.08) * np.minimum(1.0, (0.95 - hx) / 0.18)
    add(mix, horn, 39.1, 0.22, pan=0.2)

    # 4. Pre-punch 80ms micro-ducks right before big reveals (Ricks Clips signature punch!)
    for duck_at in [18.65, 19.20, 23.75, 28.85, 38.20]:
        i0 = max(0, int((duck_at - 0.095) * SR))
        i1 = min(N, int((duck_at - 0.010) * SR))
        mix[i0:i1] *= 0.22

    # 5. Opening 0.25s lead-in ramp + clean tail fade
    fade_in = int(0.25 * SR)
    mix[:fade_in] *= np.linspace(0.08, 1.0, fade_in)[:, None]
    fade_out = int(0.35 * SR)
    mix[-fade_out:] *= np.linspace(1.0, 0.05, fade_out)[:, None]

    # Normalize to -17.3 dB RMS target (soft-limit peak safely below -1.2 dB)
    rms = np.sqrt(np.mean(mix ** 2))
    target_rms = 10 ** (-16.6 / 20.0)
    mix *= target_rms / max(rms, 1e-6)
    peak_cap = 10 ** (-1.5 / 20.0)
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
