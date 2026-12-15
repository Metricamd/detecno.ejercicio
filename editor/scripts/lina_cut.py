"""Reel de doña Lina (ref/video4.mp4): 85 años, superó un cáncer, necesita ayuda con su
medicina para la presión y Valeria (Yolapp) promete conseguirla.

Como scripts/alvaro3_cut.py (ideas completas, pausas > 0,7 s fuera, voz realzada,
seguimiento de caras), pero aquí la entrevistada está a la izquierda o al centro y la
entrevistadora a la derecha, a menudo de perfil o cortada por el borde. Para cada tramo
se guarda qué parte del tiempo se le ve la cara (mCover): la burbuja solo sale si se ve.
Uso (desde editor/): python3 scripts/lina_cut.py
Necesita work/al4/enh.wav y work/al4/faces.json. Escribe public/lina/edit.mp4 y src/lina/edit.json.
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
    (318.85, 320.35, "M"),  # "¿Cuántos años tiene usted?"
    (320.80, 323.70, "H"),  # "Tengo 85."
    (325.25, 326.55, "M"),  # "¿Cómo se llama?"
    (326.80, 329.88, "H"),  # "Lina. Lina Paredes."
    (8.70, 13.10, "M"),  # "Bueno, me presento, yo soy Valeria, estoy pues haciendo"
    (14.90, 20.78, "M"),  # "como videos para recolectar justamente ayuda para personas que lo necesitan, ¿no?"
    (20.78, 25.18, "M"),  # "Ahorita ya trajimos productos de limpieza, ya trajimos pañales,"
    (26.00, 33.84, "M"),  # "estamos como recaudando y me gustaría saber si usted necesita algo para poder traérselo también, para que pueda compartir."
    (41.10, 45.16, "M"),  # "Igual puede ser comida, medicina, si es que la necesita."
    (45.45, 47.40, "H"),  # "Ah, medicina, sí, esto tomo yo."
    (73.30, 77.24, "H"),  # "Solo eso, porque me llegó a dar cáncer, pero me sané de eso."
    (77.24, 78.38, "M"),  # "Ah, qué bueno. Bendito Dios."
    (116.30, 123.30, "H"),  # "Ya después me dieron de alta, que ya se me quitó totalmente, pero que cada año yo vaya."
    (123.28, 125.20, "M"),  # "Sí, tiene que ir a checarse, a revisar."
    (125.26, 127.74, "H"),  # "Sí, la doctora ya dice que no lo tengo."
    (127.86, 128.48, "M"),  # "Qué bueno."
    (138.95, 140.42, "H"),  # "Pero el caro es este."
    (140.95, 143.15, "M"),  # "¿Y ese se lo traen ahorita sus familiares?"
    (143.75, 146.00, "H"),  # "Sí, mi hermana me lo trae."
    (150.30, 158.00, "H"),  # "Sí, precisamente me dijo que iba a tratar de ver a alguien… porque ella dice que gasta mucho."
    (158.04, 159.04, "M"),  # "Sí, es muy cara."
    (164.18, 177.24, "M"),  # "Entonces usted lo que necesitaría son para sus medicamentos. Vamos a tratar de conseguir el dinero… para que no esté gastando en las medicinas."
    (177.24, 177.95, "H"),  # "Para que no esté gastando."
]

pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", "work/al4/enh.wav", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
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
    spans.append({"start": round(acc, 3), "end": round(acc + b - a, 3), "src": a, "speaker": spk, "seg": si, "mCover": round(m_cover, 2)})
    for who in ("M", "H"):
        pts = [(acc + t - a, *p) for t in np.arange(a, b, 0.1) if (p := face_at(t, who))]
        if pts:
            tracks[who] += smooth_track(pts)
    acc += b - a
    cuts.append(round(acc, 3))
cuts = cuts[:-1]

os.makedirs("public/lina", exist_ok=True)
os.makedirs("src/lina", exist_ok=True)
json.dump({"duration": round(acc, 3), "cuts": cuts, "spans": spans, "trackM": tracks["M"], "trackH": tracks["H"]}, open("src/lina/edit.json", "w"), indent=0)

# cada tramo por separado (poca memoria) y concat. Se escala a 1080×1920 con lanczos
# y un poco de nitidez: el original es 720×1280 y los close-ups lo amplían mucho.
tmp = "work/al4/pieces"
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
                "public/lina/edit.mp4"], check=True)
print(f"{len(pieces)} tramos, {len(cuts)} cortes, duración {acc:.2f}s, {len(tracks["M"])}+{len(tracks["H"])} puntos de cara")
