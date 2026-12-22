"""Reel "Abuelitos" versión Instagram (ref/video6.mp4). Petición del usuario: a 1.2×, que solo
salga ella, sin silencios ni pausas largas y con un mensaje de reel de Instagram.

Mensaje (frases completas de ella, en orden): lo que vimos → creíamos pañales/limpieza pero
piden cosas básicas (frijoles, mollejas, platicar) → quieren un día diferente → causa en Yolapp
para una posada con lo que pidieron → ayúdanos o comparte el link → entra a Yolapp.
Pausas de más de 0,35 s → ~0,2 s. Luego todo a 1.2× (atempo).
Uso (desde editor/): python3 scripts/abuelitos2_cut.py
Escribe public/abuelitos2/edit.mp4 y src/abuelitos2/edit.json (tiempos ya a 1.2×).
"""
import json, os, subprocess
import numpy as np
from faster_whisper.vad import get_speech_timestamps, VadOptions

SRC = "ref/video6.mp4"
SPEED = 1.2
KEEP = [
    (0.00, 13.58),  # "Bueno, pues de ahorita que fuimos a la casa hogar del Abuelo Feliz, pues pudimos ver varias cosas que necesitan,"
    (13.58, 46.20),  # "que muchas veces uno da por hecho que puedan necesitar pañales, cosas de limpieza… pero en realidad… nos pedían frijoles, mollejas, que fuéramos a platicar un rato, que estuviéramos ahí,"
    (54.55, 62.50),  # "ellos quieren pasar un buen rato, quieren platicar, quieren despejarse, que un día sea diferente a todos los demás."
    (149.38, 157.70),  # "Entonces ahorita nosotros vamos a crear una causa más en Yolapp a nombre de los abuelitos de la estancia,"
    (183.58, 196.12),  # "para hacerles como una tipo posada, una comida… frijolitos, mollejas, tortillas con manteca."
    (200.98, 215.40),  # "espero que nos puedan ayudar, y si no… compartiendo el link con sus conocidos… para que podamos hacerle esta comida que ellos piden."
    (227.00, 235.76),  # "Así es, entonces entra a Yolapp… sube tu causa, y si no, ayúdanos a compartir. Bye."
]
AIR = 0.1

pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", "work/v6/enh.wav", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
xa = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
pieces = []
for (a, b) in KEEP:
    ts = get_speech_timestamps(xa[int(a * 16000):int(b * 16000)], VadOptions(threshold=0.5, min_silence_duration_ms=350, speech_pad_ms=0))
    sp = [(a + t["start"] / 16000, a + t["end"] / 16000) for t in ts]
    cur = a
    for (s0, e0), (s1, e1) in zip(sp, sp[1:]):
        pieces.append((cur, e0 + AIR))
        cur = s1 - AIR
    pieces.append((cur, b))
pieces = [(round(a * 30) / 30, round(b * 30) / 30) for a, b in pieces if b - a > 0.15]

faces = json.load(open("work/v6/faces.json"))
ft = np.array([f["t"] for f in faces])
def face_at(t):
    i = int(np.argmin(np.abs(ft - t)))
    # ella está al centro o a la derecha; él, arriba a la izquierda (a veces casi igual de grande)
    c = [q for q in faces[i]["faces"] if q[0] + q[2] / 2 > 0.38]
    if not c:
        return None
    f = max(c, key=lambda q: q[3])
    return (f[0] + f[2] / 2, f[1] + f[3] / 2, f[3])

spans, track, acc = [], [], 0.0
for i, (a, b) in enumerate(pieces):
    d = (b - a) / SPEED
    spans.append({"start": round(acc, 3), "end": round(acc + d, 3), "src": a, "speaker": "F", "seg": i})
    for t in np.arange(a, b, 0.1):
        p = face_at(t)
        if p:
            track.append([round(acc + (t - a) / SPEED, 2), round(p[0], 4), round(p[1], 4), round(p[2], 4)])
    acc += d
# suavizado
arr = np.array(track)
for c in (1, 2, 3):
    v = arr[:, c]
    med = np.array([np.median(v[max(0, j - 3):j + 4]) for j in range(len(v))])
    pad = np.pad(med, (4, 4), mode="edge")
    arr[:, c] = np.convolve(pad, np.ones(9) / 9, mode="valid")
track = [[round(float(r[0]), 2), round(float(r[1]), 4), round(float(r[2]), 4), round(float(r[3]), 4)] for r in arr]
os.makedirs("public/abuelitos2", exist_ok=True)
os.makedirs("src/abuelitos2", exist_ok=True)
json.dump({"duration": round(acc, 3), "speed": SPEED, "spans": spans, "trackF": track}, open("src/abuelitos2/edit.json", "w"), indent=0)

tmp = "work/v6/pieces2"
os.makedirs(tmp, exist_ok=True)
lst = []
for i, (a, b) in enumerate(pieces):
    d = b - a
    out = f"{tmp}/p{i:02d}.mp4"
    cont_in = i > 0 and abs(pieces[i - 1][1] - a) < 0.02
    cont_out = i + 1 < len(pieces) and abs(pieces[i + 1][0] - b) < 0.02
    af = ([] if cont_in else ["afade=t=in:d=0.05"]) + ([] if cont_out else [f"afade=t=out:st={d - 0.07:.3f}:d=0.07"])
    af += [f"atempo={SPEED}", "aformat=channel_layouts=stereo", "aresample=48000"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{d:.3f}", "-i", SRC, "-ss", f"{a:.3f}", "-t", f"{d:.3f}", "-i", "work/v6/enh.wav",
                    "-map", "0:v:0", "-map", "1:a:0", "-vf", f"setpts=PTS/{SPEED},fps=30,scale=1080:1920,setsar=1",
                    "-af", ",".join(af), "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-c:a", "pcm_s16le", out], check=True)
    lst.append(f"file '{os.path.abspath(out)}'")
open(f"{tmp}/list.txt", "w").write("\n".join(lst))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/list.txt",
                "-c:v", "libx264", "-crf", "21", "-preset", "slow", "-r", "30", "-c:a", "aac", "-b:a", "256k",
                "public/abuelitos2/edit.mp4"], check=True)
print(f"{len(pieces)} tramos, duración {acc:.2f}s (a {SPEED}×), {len(track)} puntos de cara")
