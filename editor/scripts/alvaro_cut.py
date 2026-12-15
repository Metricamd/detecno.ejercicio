"""Reel del señor Álvaro (ref/alvaro.mov): selección de tramos, corte de silencios,
voz realzada y seguimiento de su cara para los close-ups.

Uso (desde editor/): python3 scripts/alvaro_cut.py
Necesita work/alv/faces.json (YuNet a 5 fps) y escribe:
  public/alvaro/edit.mp4  vídeo 1080×1920 a 30 fps con la voz limpia
  src/alvaro/edit.json    tramos, cortes, hablante y trayectoria de la cara
"""
import json, os, subprocess
import numpy as np
from faster_whisper.vad import get_speech_timestamps, VadOptions

SRC = "ref/alvaro.mov"
AIR = 0.08

# Tramos del original en el orden del reel: (inicio, fin, hablante)
# A = Álvaro, E = entrevistador, C = quien graba
SEGMENTS = [
    (66.40, 67.10, "A"),  # "Tengo 96."
    (68.60, 71.00, "A"),  # "En febrero cumplo mis 96 años."
    (0.00, 5.80, "E"),  # "El edificio de la JAPAY… ¿ahí sigue?"
    (5.90, 8.35, "A"),  # "No, no, no, perdón, no está"
    (9.70, 10.32, "A"),  # "no está"
    (28.30, 34.75, "A"),  # "No sé. Pero ahí donde está el depósito, ahí está."
    (36.15, 38.70, "C"),  # "Dice que es el del rey Tutul Xiu, ¿cómo dijo?"
    (39.10, 44.00, "A"),  # "No, pero el Tutul Xiu salió del tanque…"
    (53.45, 60.36, "E"),  # "Voy a investigar qué pasó… sí había un vestigio."
    (60.78, 63.08, "A"),  # "Sí. Yo lo vi, yo estaba ahí"
    (63.62, 66.42, "C"),  # "Dice que tenía 10 años cuando lo vio."
    (20.30, 27.34, "E"),  # "sé que hay un pedazo de la ruina… investigarlo."
    (97.62, 99.34, "E"),  # "Que usted siga viviendo su vida."
]

# 1. voz realzada del original completo (16 kHz para el VAD)
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", "work/alv/enh.wav", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                     capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768

# 2. dentro de cada tramo, quitar silencios > 0,3 s (dejando 0,08 s de aire)
pieces = []  # (src_a, src_b, speaker, seg_index)
for si, (a, b, spk) in enumerate(SEGMENTS):
    seg = x[int(a * 16000):int(b * 16000)]
    ts = get_speech_timestamps(seg, VadOptions(threshold=0.5, min_silence_duration_ms=300, speech_pad_ms=0, min_speech_duration_ms=100))
    sp = [(a + t["start"] / 16000, a + t["end"] / 16000) for t in ts]
    if not sp:
        continue
    cur = [a, sp[0][1]]
    for (s0, e0), (s1, e1) in zip(sp, sp[1:]):
        if s1 - e0 > 0.3:
            pieces.append((cur[0], e0 + AIR, spk, si))
            cur = [s1 - AIR, e1]
        else:
            cur[1] = e1
    pieces.append((cur[0], b, spk, si))
pieces = [(round(p[0] * 30) / 30, round(p[1] * 30) / 30, p[2], p[3]) for p in pieces if p[1] - p[0] > 0.1]

# 3. mapa de tiempos y trayectoria de la cara de Álvaro
faces = json.load(open("work/alv/faces.json"))
ft = np.array([f["t"] for f in faces])
def alvaro_at(t):
    i = int(np.argmin(np.abs(ft - t)))
    cand = [f for f in faces[i]["faces"] if f[3] > 0.06]
    if not cand:
        return None
    f = min(cand, key=lambda c: c[1])  # la cara más alta del encuadre
    return (f[0] + f[2] / 2, f[1] + f[3] / 2, f[3])

out_t, out_x, out_y, out_h = [], [], [], []
acc = 0.0
cuts, spans = [], []
for (a, b, spk, si) in pieces:
    spans.append({"start": round(acc, 3), "end": round(acc + b - a, 3), "src": a, "speaker": spk, "seg": si})
    # Álvaro fuera de 0–72 s no está en faces.json: se usa la última posición conocida
    for t in np.arange(a, b, 0.1):
        p = alvaro_at(min(t, 71.9))
        if p:
            out_t.append(round(acc + t - a, 2)); out_x.append(p[0]); out_y.append(p[1]); out_h.append(p[2])
    acc += b - a
    cuts.append(round(acc, 3))
cuts = cuts[:-1]

# suavizado por plano (mediana + media móvil), sin cruzar cortes
track = []
bounds = [0] + cuts + [acc]
for k in range(len(bounds) - 1):
    idx = [i for i, t in enumerate(out_t) if bounds[k] <= t < bounds[k + 1]]
    if not idx:
        continue
    for arr_name in ("x", "y", "h"):
        pass
    xs = np.array([out_x[i] for i in idx]); ys = np.array([out_y[i] for i in idx]); hs = np.array([out_h[i] for i in idx])
    def smooth(v, n=7):
        if len(v) < 3:
            return v
        med = np.array([np.median(v[max(0, j - 2):j + 3]) for j in range(len(v))])
        ker = np.ones(min(n, len(med))) / min(n, len(med))
        pad = np.pad(med, (len(ker) // 2, len(ker) - 1 - len(ker) // 2), mode="edge")
        return np.convolve(pad, ker, mode="valid")
    for j, i in enumerate(idx):
        track.append([out_t[i], round(float(smooth(xs)[j]), 4), round(float(smooth(ys)[j]), 4), round(float(smooth(hs)[j]), 4)])

os.makedirs("public/alvaro", exist_ok=True)
os.makedirs("src/alvaro", exist_ok=True)
json.dump({"duration": round(acc, 3), "cuts": cuts, "spans": spans, "track": track},
          open("src/alvaro/edit.json", "w"), indent=0)

# 4. render del corte: cada tramo por separado (poca memoria) y luego concat sin recomprimir
tmp = "work/alv/pieces"
os.makedirs(tmp, exist_ok=True)
lst = []
for i, (a, b, _, _) in enumerate(pieces):
    d = b - a
    out = f"{tmp}/p{i:02d}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-i", SRC, "-ss", f"{a:.3f}", "-i", "work/alv/enh.wav", "-t", f"{d:.3f}",
                    "-map", "0:v:0", "-map", "1:a:0",
                    "-vf", "fps=30,scale=1080:1920,setsar=1",
                    "-af", f"afade=t=in:d=0.01,afade=t=out:st={d - 0.01:.3f}:d=0.01,aformat=channel_layouts=stereo,aresample=48000",
                    "-c:v", "libx264", "-crf", "18", "-preset", "fast", "-c:a", "pcm_s16le", out], check=True)
    lst.append(f"file '{os.path.abspath(out)}'")
open(f"{tmp}/list.txt", "w").write("\n".join(lst))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/list.txt",
                "-c:v", "libx264", "-crf", "20", "-preset", "slow", "-r", "30", "-c:a", "aac", "-b:a", "256k",
                "public/alvaro/edit.mp4"], check=True)
print(f"{len(pieces)} tramos, {len(cuts)} cortes, duración {acc:.2f}s, {len(track)} puntos de cara".replace("{n}", str(len(pieces))))
