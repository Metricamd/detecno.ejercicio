"""Efectos para memes (sintetizados con numpy, sin licencias):
boom.wav: golpe grave tipo "boom" para caras de sorpresa; kaching.wav: caja registradora para comisiones.
Uso: python3 scripts/make_sfx_meme.py public/sfx"""
import sys, wave
import numpy as np
SR = 48000
out = sys.argv[1]
def save(name, x):
    x = np.clip(x / (np.max(np.abs(x)) + 1e-9) * 0.9, -1, 1)
    st = np.repeat((x * 32767).astype(np.int16)[:, None], 2, axis=1)
    w = wave.open(f"{out}/{name}", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
t = np.arange(int(SR * 1.2)) / SR
f = 55 * np.exp(-t * 1.5) + 30
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
boom = np.tanh(boom * 3) + 0.3 * np.random.default_rng(1).normal(0, 1, len(t)) * np.exp(-t * 40)
save("boom.wav", boom)
t = np.arange(int(SR * 0.9)) / SR
ka = np.random.default_rng(2).normal(0, 1, len(t)) * np.exp(-t * 60) * 0.6
bell = sum(np.sin(2 * np.pi * fr * t) * np.exp(-t * d) for fr, d in [(2093, 4), (2637, 5), (3136, 6), (4186, 7)])
bell = np.where(t > 0.08, np.roll(bell, int(0.08 * SR)), 0)
save("kaching.wav", ka + bell * 0.5)
print("ok")
