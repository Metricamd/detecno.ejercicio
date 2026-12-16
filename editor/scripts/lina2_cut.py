"""Reel 2 de doña Lina (ref/video4.mp4): su infancia en Chicxulub Puerto, hija de pescador,
"nadie en su familia es diabético", y el puente a Yolapp con la entrega de ayuda.

Como scripts/lina_cut.py. Novedad: un tramo con 4.º campo "wide" va en plano abierto
(b-roll de la entrega: bolsas y productos), sin seguir caras ni burbuja.
Uso (desde editor/): python3 scripts/lina2_cut.py
Escribe public/lina2/edit.mp4 y src/lina2/edit.json.
"""
import json, os, subprocess
import numpy as np
from faster_whisper.vad import get_speech_timestamps, VadOptions

SRC = "ref/video4.mp4"
# Corrección del usuario (borrador 2): "que termine bien las frases". Solo se quitan
# pausas de más de 0,7 s, se dejan 0,25 s de aire y cada tramo es una idea completa.
MIN_SIL = 0.7
AIR = 0.25
# (inicio, fin, hablante) en el orden del reel. M = entrevistadora, H = don Álvaro
SEGMENTS = [
    (227.10, 229.40, "H"),  # "Ninguno de nosotros somos diabéticos."
    (229.36, 230.74, "M"),  # "Ay, qué bueno, qué bueno."
    (230.70, 236.95, "H"),  # "Ninguno, porque nosotros como vivimos aquí en el puerto de Chicxulub Puerto,"
    (242.00, 247.32, "H"),  # "pues comíamos mucho pescado, mi papá era pescador,"
    (276.90, 286.56, "H"),  # "lo mejor era para sus hijos, cuando traía un mero era para sus hijos… nos alimentaba a los hijos."
    (286.62, 290.30, "M"),  # "Ay, qué bueno, qué bueno, por eso no está tan enferma ahorita."
    (290.42, 292.06, "H"),  # "Ni ellos fueron diabéticos."
    (292.14, 293.42, "M"),  # "Ay, qué bueno, bendito Dios."
    (8.70, 13.10, "M"),  # "Bueno, me presento, yo soy Valeria, estoy pues haciendo"
    (14.90, 20.78, "M", "wide"),  # "como videos para recolectar justamente ayuda para personas que lo necesitan, ¿no?" (b-roll entrega)
    (20.78, 25.18, "M", "wide"),  # "Ahorita ya trajimos productos de limpieza, ya trajimos pañales," (b-roll entrega)
]

pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", "work/al4/enh.wav", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                     capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768

pieces = []
for si, (a, b, spk, *mode) in enumerate(SEGMENTS):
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

faces = json.load(open("work/al4/faces.json"))
ft = np.array([f["t"] for f in faces])
LAST = {"M": None, "H": None}
def face_at(t, who):
    """Entrevistadora (M) = cara a la derecha (x > 0,6); entrevistada (H) = la de x < 0,6
    más cercana a su posición anterior."""
    i = int(np.argmin(np.abs(ft - t)))
    cen = lambda c: (c[0] + c[2] / 2, c[1] + c[3] / 2)
    # c[3] >= 0.075: se ignoran las caras pequeñas del fondo (otra residente detrás)
    cand = [c for c in faces[i]["faces"] if c[3] >= 0.075 and (cen(c)[0] > 0.6 if who == "M" else cen(c)[0] < 0.6)]
    if not cand:
        return None
    if LAST[who] is None:
        f = (max if who == "M" else min)(cand, key=lambda c: abs(cen(c)[0] - 0.4) if who == "H" else cen(c)[0])
    else:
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
    ts_ = np.arange(a, b, 0.1)
    m_cover = sum(1 for t in ts_ if face_at(t, "M")) / max(1, len(ts_))
    spans.append({"start": round(acc, 3), "end": round(acc + b - a, 3), "src": a, "speaker": spk, "seg": si, "mCover": round(m_cover, 2),
                  "wide": len(SEGMENTS[si]) > 3 and SEGMENTS[si][3] == "wide"})
    for who in ("M", "H"):
        pts = [(acc + t - a, *p) for t in np.arange(a, b, 0.1) if (p := face_at(t, who))]
        if pts:
            tracks[who] += smooth_track(pts)
    acc += b - a
    cuts.append(round(acc, 3))
cuts = cuts[:-1]

os.makedirs("public/lina2", exist_ok=True)
os.makedirs("src/lina2", exist_ok=True)
json.dump({"duration": round(acc, 3), "cuts": cuts, "spans": spans, "trackM": tracks["M"], "trackH": tracks["H"]}, open("src/lina2/edit.json", "w"), indent=0)

# cada tramo por separado (poca memoria) y concat. Se escala a 1080×1920 con lanczos
# y un poco de nitidez: el original es 720×1280 y los close-ups lo amplían mucho.
tmp = "work/al4/pieces2"
os.makedirs(tmp, exist_ok=True)
lst = []
for i, (a, b, _, _) in enumerate(pieces):
    d = b - a
    out = f"{tmp}/p{i:02d}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-i", SRC, "-ss", f"{a:.3f}", "-i", "work/al4/enh.wav", "-t", f"{d:.3f}",
                    "-map", "0:v:0", "-map", "1:a:0",
                    "-vf", "fps=30,scale=1080:1920:flags=lanczos,unsharp=5:5:0.6:5:5:0.0,setsar=1",
                    "-af", f"afade=t=in:d=0.03,afade=t=out:st={d - 0.03:.3f}:d=0.03,aformat=channel_layouts=stereo,aresample=48000",
                    "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-c:a", "pcm_s16le", out], check=True)
    lst.append(f"file '{os.path.abspath(out)}'")
open(f"{tmp}/list.txt", "w").write("\n".join(lst))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/list.txt",
                "-c:v", "libx264", "-crf", "22", "-preset", "slow", "-r", "30", "-c:a", "aac", "-b:a", "256k",
                "public/lina2/edit.mp4"], check=True)
print(f"{len(pieces)} tramos, {len(cuts)} cortes, duración {acc:.2f}s, {len(tracks["M"])}+{len(tracks["H"])} puntos de cara")
