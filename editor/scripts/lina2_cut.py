"""Reel 2 de doña Lina (ref/video4.mp4): su infancia en Chicxulub Puerto, hija de pescador,
"nadie en su familia es diabético". Cierre con imágenes de la entrega de Yolapp.

Corrección del usuario: "más conectada a la plática". La plática va SEGUIDA y en orden
(224–293 s del original). Solo se quita "tortuga, huevo de tortuga, huevo de gaviota"
(especies protegidas). Los tramos contiguos se cortan solo para cambiar el zoom: el audio
sigue sin saltos (sin fundidos donde no hay corte real).
Modos (4.º campo): "wide" = plano abierto sin seguir caras; "mute" = sin la voz del original.
Uso (desde editor/): python3 scripts/lina2_cut.py
Escribe public/lina2/edit.mp4 y src/lina2/edit.json.
"""
import json, os, subprocess
import numpy as np
from faster_whisper.vad import get_speech_timestamps, VadOptions

SRC = "ref/video4.mp4"
# Corrección del usuario (borrador 2): "que termine bien las frases". Solo se quitan
# pausas de más de 0,7 s, se dejan 0,25 s de aire y cada tramo es una idea completa.
MIN_SIL = 1.0  # sin uso: en este reel no se quitan pausas (ver bucle de tramos)
AIR = 0.35
# (inicio, fin, hablante) en el orden del reel. M = entrevistadora, H = don Álvaro
SEGMENTS = [
    (225.28, 229.38, "H"),  # "Lo que sí, todos nosotros, ninguno de nosotros somos diabéticos."
    (229.38, 230.74, "M"),  # "Ay, qué bueno, qué bueno."
    (230.74, 236.92, "H"),  # "Ninguno, porque nosotros como vivimos aquí en el puerto de Chicxulub Puerto,"
    (236.92, 242.04, "H"),  # "pero ya estábamos aquí viviendo, se vendió la casa,"
    (242.04, 246.14, "H"),  # "pues comíamos mucho pescado,"
    (246.14, 251.70, "H"),  # "mi papá era pescador, todo lo mejor era para nosotros."
    #  (251.70–257.95 fuera: "Y ya comí tortuga, huevo de tortuga, huevo de gaviota,")
    (257.95, 264.60, "H"),  # "pulpo, calamar, cazón."
    (264.60, 268.34, "M"),  # "¿Ahí en Progreso se da el… o en qué puerto me dijo?"
    (268.34, 269.34, "H"),  # "Chicxulub Puerto."
    (269.34, 271.50, "M"),  # "Ah, Chicxulub, pegado con Progreso." "Sí, sí, sí."
    (271.50, 273.56, "M"),  # "¿Y ahí se da todo eso que…?"
    (273.56, 278.60, "H"),  # "Sí, pues mi papá conocía la pesca, lo mejor era para sus hijos,"
    (278.60, 282.70, "H"),  # "cuando traía un mero era para sus hijos,"
    (282.70, 286.60, "H"),  # "y todo lo mejor lo hemos comido y más, o sea, nos alimentaba a los hijos."
    (286.60, 290.38, "M"),  # "Ay, qué bueno, qué bueno, por eso no está tan enferma ahorita."
    (290.38, 292.10, "H"),  # "Ni ellos fueron diabéticos."
    (292.10, 293.50, "M"),  # "Ay, qué bueno, bendito Dios."
    (17.20, 21.70, "B", "wide", "mute"),  # cierre: la entrega de Yolapp (bolsas y productos), solo música
]

pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", "work/al4/enh.wav", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                     capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768

pieces = []
for si, (a, b, spk, *mode) in enumerate(SEGMENTS):
    if True:  # plática seguida: se usa entera (el VAD confundía su voz baja con silencio)
        pieces.append((a, b, spk, si))
        continue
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
                  "wide": "wide" in SEGMENTS[si][3:], "mute": "mute" in SEGMENTS[si][3:]})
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
for i, (a, b, _, si) in enumerate(pieces):
    d = b - a
    out = f"{tmp}/p{i:02d}.mp4"
    # fundido solo donde hay corte real (no entre tramos contiguos: ahí el audio sigue igual)
    cont_in = i > 0 and abs(pieces[i - 1][1] - a) < 0.02
    cont_out = i + 1 < len(pieces) and abs(pieces[i + 1][0] - b) < 0.02
    af = []
    if not cont_in:
        af.append("afade=t=in:d=0.03")
    if not cont_out:
        af.append(f"afade=t=out:st={d - 0.03:.3f}:d=0.03")
    if "mute" in SEGMENTS[si][3:]:
        af = ["volume=0"]
    af += ["aformat=channel_layouts=stereo", "aresample=48000"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-i", SRC, "-ss", f"{a:.3f}", "-i", "work/al4/enh.wav", "-t", f"{d:.3f}",
                    "-map", "0:v:0", "-map", "1:a:0",
                    "-vf", "fps=30,scale=1080:1920:flags=lanczos,unsharp=5:5:0.6:5:5:0.0,setsar=1",
                    "-af", ",".join(af),
                    "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-c:a", "pcm_s16le", out], check=True)
    lst.append(f"file '{os.path.abspath(out)}'")
open(f"{tmp}/list.txt", "w").write("\n".join(lst))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/list.txt",
                "-c:v", "libx264", "-crf", "22", "-preset", "slow", "-r", "30", "-c:a", "aac", "-b:a", "256k",
                "public/lina2/edit.mp4"], check=True)
print(f"{len(pieces)} tramos, {len(cuts)} cortes, duración {acc:.2f}s, {len(tracks["M"])}+{len(tracks["H"])} puntos de cara")
