"""Reel 3 de don Álvaro (ref/video3.mp4, con la entrevistadora): su edad, su secreto,
"Libertad", la comida y la aplicación con la que ayuda la entrevistadora.

Como scripts/alvaro2_cut.py (tramos, pausas > 0,7 s fuera, voz realzada y
trayectoria de las dos caras), pero cada cara sigue a la del instante anterior para no
saltar a quien pasa por el fondo.
Uso (desde editor/): python3 scripts/alvaro3_cut.py
Necesita work/al3/enh.wav y work/al3/faces.json. Escribe public/alvaro3/edit.mp4 y src/alvaro3/edit.json.
"""
import json, os, subprocess
import numpy as np
from faster_whisper.vad import get_speech_timestamps, VadOptions

SRC = "ref/video3.mp4"
# Corrección del usuario (borrador 2): "que termine bien las frases". Solo se quitan
# pausas de más de 0,7 s, se dejan 0,25 s de aire y cada tramo es una idea completa.
MIN_SIL = 0.7
AIR = 0.25
# (inicio, fin, hablante) en el orden del reel. M = entrevistadora, H = don Álvaro
SEGMENTS = [
    (307.45, 308.85, "M"),  # "¿Cuántos años tiene usted?"
    (309.70, 313.50, "H"),  # "Pues apenas voy a cumplir 96."
    (314.35, 319.95, "M"),  # "¡Órale! Bastante, qué padre, me da gusto que siga llegando a muchísimos, muchísimos más."
    (321.30, 325.06, "H"),  # "En 1964 dejé cigarro y trago."
    (325.06, 326.45, "M"),  # "¿En el 64?"
    (326.45, 331.40, "H"),  # "En el 64. Ni una copa. Para fiesta en mi casa."
    (43.62, 45.25, "M"),  # "¿Qué ustedes necesitarían?"
    (45.90, 46.80, "H"),  # "Libertad."
    (47.05, 51.30, "M"),  # "¿Libertad? ¿Más paseos? ¿Que pudieran salir? No."
    (52.30, 64.30, "H"),  # "Es que la cosa aquí es muy dura… el almuerzo… las dos tortillas."
    (64.75, 67.40, "M"),  # "Ok, entonces necesita más alimentos, ¿no?"
    (80.30, 84.05, "M"),  # "Ok, entonces, ¿y qué le gusta a usted comer para que se lo pueda traer?"
    (87.35, 90.35, "H"),  # "Pues yo soy tan pobre. Me gusta lo pobre."
    (129.70, 137.60, "M"),  # "Bueno, entonces al siguiente le traigo sus frijoles con manteca y sus tortillas, ¿no? Le gusta."
    (182.40, 183.45, "H"),  # "¿Eres reportera?"
    (183.50, 185.58, "M"),  # "Sí, no soy reportera,"
    (189.62, 191.95, "M"),  # "una aplicación donde ayudo a gente." (sin "una asociación": corrección del usuario)
    (0.00, 6.66, "M"),  # "Somos una empresa que se dedica a darle ayuda a las personas que lo necesitan."
    (6.66, 16.16, "M"),  # "Hay muy pocos. ¿Ayuda? Ajá. Muy pocos; más bien para quitarle a uno, sí hay muchos. Sí, pero para ayudar, muy pocos, ¿verdad?"
    (16.16, 17.54, "H"),  # "Muy pocos, muy poquitos. Así es."
]

pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", "work/al3/enh.wav", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                     capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768

pieces = []
for si, (a, b, spk) in enumerate(SEGMENTS):
    seg = x[int(a * 16000):int(b * 16000)]
    ts = get_speech_timestamps(seg, VadOptions(threshold=0.5, min_silence_duration_ms=int(MIN_SIL * 1000), speech_pad_ms=0, min_speech_duration_ms=100))
    sp = [(a + t["start"] / 16000, a + t["end"] / 16000) for t in ts]
    if not sp:
        continue
    cur = [a, sp[0][1]]
    for (s0, e0), (s1, e1) in zip(sp, sp[1:]):
        if s1 - e0 > MIN_SIL:
            pieces.append((cur[0], e0 + AIR, spk, si))
            cur = [s1 - AIR, e1]
        else:
            cur[1] = e1
    pieces.append((cur[0], b, spk, si))
pieces = [(round(p[0] * 30) / 30, round(p[1] * 30) / 30, p[2], p[3]) for p in pieces if p[1] - p[0] > 0.1]

faces = json.load(open("work/al3/faces.json"))
ft = np.array([f["t"] for f in faces])
LAST = {"M": None, "H": None}
def face_at(t, who):
    i = int(np.argmin(np.abs(ft - t)))
    cand = [c for c in faces[i]["faces"] if (c[0] + c[2] / 2 < 0.55 if who == "M" else c[0] + c[2] / 2 > 0.4)]
    if not cand:
        return None
    cen = lambda c: (c[0] + c[2] / 2, c[1] + c[3] / 2)
    if LAST[who] is None:
        f = (min if who == "M" else max)(cand, key=lambda c: cen(c)[0])
    else:  # la más cercana a la posición anterior: no salta a otra persona
        lx, ly = LAST[who]
        f = min(cand, key=lambda c: (cen(c)[0] - lx) ** 2 + (cen(c)[1] - ly) ** 2)
    LAST[who] = cen(f)
    return (f[0] + f[2] / 2, f[1] + f[3] / 2, f[3])

def smooth_track(pts):
    arr = np.array(pts)
    # mediana móvil + media móvil dentro del plano: cámara estable, sin saltos
    for c in (1, 2, 3):
        v = arr[:, c]
        med = np.array([np.median(v[max(0, j - 3):j + 4]) for j in range(len(v))])
        n = min(9, len(med))
        pad = np.pad(med, (n // 2, n - 1 - n // 2), mode="edge")
        arr[:, c] = np.convolve(pad, np.ones(n) / n, mode="valid")
    return [[round(float(r[0]), 2), round(float(r[1]), 4), round(float(r[2]), 4), round(float(r[3]), 4)] for r in arr]

# Trayectoria de las DOS caras en todos los tramos: la de quien habla para el plano
# principal y la otra para la burbuja / el plano de escucha.
spans, cuts = [], []
tracks = {"M": [], "H": []}
acc = 0.0
for (a, b, spk, si) in pieces:
    spans.append({"start": round(acc, 3), "end": round(acc + b - a, 3), "src": a, "speaker": spk, "seg": si})
    for who in ("M", "H"):
        pts = [(acc + t - a, *p) for t in np.arange(a, b, 0.1) if (p := face_at(t, who))]
        if pts:
            tracks[who] += smooth_track(pts)
    acc += b - a
    cuts.append(round(acc, 3))
cuts = cuts[:-1]

os.makedirs("public/alvaro3", exist_ok=True)
os.makedirs("src/alvaro3", exist_ok=True)
json.dump({"duration": round(acc, 3), "cuts": cuts, "spans": spans, "trackM": tracks["M"], "trackH": tracks["H"]}, open("src/alvaro3/edit.json", "w"), indent=0)

# cada tramo por separado (poca memoria) y concat. Se escala a 1080×1920 con lanczos
# y un poco de nitidez: el original es 720×1280 y los close-ups lo amplían mucho.
tmp = "work/al3/pieces"
os.makedirs(tmp, exist_ok=True)
lst = []
for i, (a, b, _, _) in enumerate(pieces):
    d = b - a
    out = f"{tmp}/p{i:02d}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-i", SRC, "-ss", f"{a:.3f}", "-i", "work/al3/enh.wav", "-t", f"{d:.3f}",
                    "-map", "0:v:0", "-map", "1:a:0",
                    "-vf", "fps=30,scale=1080:1920:flags=lanczos,unsharp=5:5:0.6:5:5:0.0,setsar=1",
                    "-af", f"afade=t=in:d=0.03,afade=t=out:st={d - 0.03:.3f}:d=0.03,aformat=channel_layouts=stereo,aresample=48000",
                    "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-c:a", "pcm_s16le", out], check=True)
    lst.append(f"file '{os.path.abspath(out)}'")
open(f"{tmp}/list.txt", "w").write("\n".join(lst))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/list.txt",
                "-c:v", "libx264", "-crf", "22", "-preset", "slow", "-r", "30", "-c:a", "aac", "-b:a", "256k",
                "public/alvaro3/edit.mp4"], check=True)
print(f"{len(pieces)} tramos, {len(cuts)} cortes, duración {acc:.2f}s, {len(tracks["M"])}+{len(tracks["H"])} puntos de cara")
