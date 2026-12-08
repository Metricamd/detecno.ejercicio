"""Corta los silencios de ref/mi-video.mp4 según estilo.md §1 y remapea las palabras.

- Silencios: VAD Silero (umbral 0,65) sin margen; se corta todo hueco > 0,3 s
  dejando 0,08 s de aire a cada lado.
- Tomas falsas: se quitan a mano (lista FALSOS).
- Audio: paso alto a 90 Hz + reducción de ruido suave; fundidos de 10 ms en cada
  corte para que no haya clics.
Uso: python3 scripts/abuelo_cut.py   (desde editor/)
Escribe public/abuelo/edit.mp4 y src/abuelo/edit.json.
"""
import json, subprocess, os

SRC = "ref/mi-video.mp4"
VAD = json.load(open("work/mi/vad_0.65.json"))
WORDS = json.load(open("work/mi/words.json"))
DUR = 60.672
AIR = 0.08
FALSOS = [(14.56, 15.58), (28.20, 29.90), (35.32, 37.38), (40.827, 41.667)]  # "para para para" -> "para"; "son este" -> "son"; "los... mmm" -> "los"; 1.er "o cosas así" repetido (corrección del usuario)

# 1. tramos a conservar
cuts = [(a[1] + AIR, b[0] - AIR) for a, b in zip(VAD, VAD[1:]) if b[0] - a[1] > 0.3]
cuts = [(max(0, VAD[0][0] - AIR) * 0, VAD[0][0] - AIR)] + cuts + FALSOS
cuts.sort()
keep, t = [], 0.0
for a, b in cuts:
    if a > t:
        keep.append((round(t, 3), round(a, 3)))
    t = max(t, b)
keep.append((round(t, 3), DUR))
# a fotogramas exactos (30 fps)
keep = [(round(a * 30) / 30, round(b * 30) / 30) for a, b in keep]

# 2. remapeo de palabras al nuevo tiempo
def remap(x):
    acc = 0.0
    for a, b in keep:
        if x < a:
            return acc  # cae en un hueco cortado
        if x <= b:
            return acc + (x - a)
        acc += b - a
    return acc

words = []
for w in WORDS:
    s, e = w["startMs"] / 1000, w["endMs"] / 1000
    if s < 0.3 and w["text"].strip().lower().startswith("hola"):
        continue  # alucinación del prompt: no se dice "hola"
    if any(a <= s and e <= b + 0.05 for a, b in FALSOS) and w["text"].strip() == "para" and s > 14.3:
        continue
    ns, ne = remap(s), remap(e)
    if ne - ns < 0.04:
        continue
    words.append({"text": w["text"].strip(), "start": round(ns, 3), "end": round(ne, 3), "src": round(s, 3)})

total = sum(b - a for a, b in keep)
cut_points = []
acc = 0.0
for a, b in keep[:-1]:
    acc += b - a
    cut_points.append(round(acc, 3))

os.makedirs("public/abuelo", exist_ok=True)
os.makedirs("src/abuelo", exist_ok=True)
json.dump({"keep": keep, "cuts": cut_points, "duration": round(total, 3), "words": words},
          open("src/abuelo/edit.json", "w"), ensure_ascii=False, indent=1)

# 3. ffmpeg: trim + concat con fundidos de audio de 10 ms
fc = []
for i, (a, b) in enumerate(keep):
    d = b - a
    fc.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}]")
    fc.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={d-0.01:.3f}:d=0.01[a{i}]")
n = len(keep)
fc.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[vc][ac]")
fc.append("[ac]highpass=f=90,afftdn=nf=-28:nr=10,aformat=channel_layouts=stereo[ao]")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-filter_complex", ";".join(fc),
                "-map", "[vc]", "-map", "[ao]", "-c:v", "libx264", "-crf", "20", "-preset", "slow",
                "-r", "30", "-c:a", "aac", "-b:a", "256k", "public/abuelo/edit.mp4"], check=True)
print(f"{n} tramos, {len(cut_points)} cortes, {DUR:.2f}s -> {total:.2f}s")
print("cortes (s):", cut_points)
