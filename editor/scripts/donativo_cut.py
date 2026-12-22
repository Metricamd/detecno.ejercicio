"""Reel "Yolapp sí cumple" (ref/video7.mp4): ella cuenta que le dio un apoyo extra de $500 a
David, que compartió su causa en redes. Petición del usuario: quitar donde se equivoca, que
la edición se sienta fluida, y acelerar a 1.2×.

Tramos = lo que dice bien, en orden. Errores quitados: "y que justo está recuperando…", el "estuvo" repetido, "para poder generar más
donativos" (repetía "más donativos") con el sorbido de después,
"y aparte…" (primer intento), "donde le deposito", y la segunda versión de "si tú también
subiste tu causa". Pausas de más de 0,6 s dentro de un tramo → ~0,36 s. Luego todo a 1.2×
(atempo: misma voz, más rápida).
Uso (desde editor/): python3 scripts/donativo_cut.py
Escribe public/donativo/edit.mp4 y src/donativo/edit.json (tiempos ya a 1.2×).
"""
import json, os, subprocess
import numpy as np
from faster_whisper.vad import get_speech_timestamps, VadOptions

SRC = "ref/video7.mp4"
SPEED = 1.2
KEEP = [
    (0.00, 8.66),  # "Oigan, el otro día estaba en Yolapp… un señor que se llama David que se quemó una pierna"
    (11.35, 21.48),  # "que justo está recaudando fondos para poder hacer sus curaciones"
    (26.22, 52.00),  # "y aparte su rehabilitación… y aquí te enseño la prueba"
    (54.65, 59.95),  # "donde le hago una donación de 500 pesos porque se movilizó muchísimo y"
    #  (59.95–62.25 fuera: primer "estuvo…" repetido — corrección del usuario)
    (62.25, 65.94),  # "estuvo compartiendo su link en todas sus plataformas, en sus redes sociales."
    #  (65.94–70.62 fuera: "para poder generar más donativos" + sorbido + "más donativos" otra vez — corrección del usuario)
    (70.62, 74.42),  # "Si tú estás en la misma situación y ya subiste tu causa,"
    (80.22, 91.60),  # "¿qué esperas? Tú, como David, comparte tu link… Esto es para que veas que Yolapp sí cumple."
]
AIR = 0.18

pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", "work/v7/enh.wav", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
xa = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
pieces = []
for (a, b) in KEEP:
    ts = get_speech_timestamps(xa[int(a * 16000):int(b * 16000)], VadOptions(threshold=0.5, min_silence_duration_ms=600, speech_pad_ms=0))
    sp = [(a + t["start"] / 16000, a + t["end"] / 16000) for t in ts]
    cur = a
    for (s0, e0), (s1, e1) in zip(sp, sp[1:]):
        pieces.append((cur, e0 + AIR))
        cur = s1 - AIR
    pieces.append((cur, b))
pieces = [(round(a * 30) / 30, round(b * 30) / 30) for a, b in pieces if b - a > 0.15]

faces = json.load(open("work/v7/faces.json"))
ft = np.array([f["t"] for f in faces])
def face_at(t):
    i = int(np.argmin(np.abs(ft - t)))
    c = faces[i]["faces"]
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
os.makedirs("public/donativo", exist_ok=True)
os.makedirs("src/donativo", exist_ok=True)
json.dump({"duration": round(acc, 3), "speed": SPEED, "spans": spans, "trackF": track}, open("src/donativo/edit.json", "w"), indent=0)

tmp = "work/v7/pieces"
os.makedirs(tmp, exist_ok=True)
lst = []
for i, (a, b) in enumerate(pieces):
    d = b - a
    out = f"{tmp}/p{i:02d}.mp4"
    cont_in = i > 0 and abs(pieces[i - 1][1] - a) < 0.02
    cont_out = i + 1 < len(pieces) and abs(pieces[i + 1][0] - b) < 0.02
    af = ([] if cont_in else ["afade=t=in:d=0.05"]) + ([] if cont_out else [f"afade=t=out:st={d - 0.07:.3f}:d=0.07"])
    af += [f"atempo={SPEED}", "aformat=channel_layouts=stereo", "aresample=48000"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{d:.3f}", "-i", SRC, "-ss", f"{a:.3f}", "-t", f"{d:.3f}", "-i", "work/v7/enh.wav",
                    "-map", "0:v:0", "-map", "1:a:0", "-vf", f"setpts=PTS/{SPEED},fps=30,scale=1080:1920,setsar=1",
                    "-af", ",".join(af), "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-c:a", "pcm_s16le", out], check=True)
    lst.append(f"file '{os.path.abspath(out)}'")
open(f"{tmp}/list.txt", "w").write("\n".join(lst))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/list.txt",
                "-c:v", "libx264", "-crf", "21", "-preset", "slow", "-r", "30", "-c:a", "aac", "-b:a", "256k",
                "public/donativo/edit.mp4"], check=True)
print(f"{len(pieces)} tramos, duración {acc:.2f}s (a {SPEED}×), {len(track)} puntos de cara")
