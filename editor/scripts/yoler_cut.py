"""Reel "Modo Yoler" (ref/video5.mp4): sketch en el que ella le explica a él cómo ganar
comisiones compartiendo causas de Yolapp.

Petición del usuario: que se escuche fluido. Cada tramo es una frase entera; solo se quitan
los huecos muertos ENTRE frases (y la repetición "te metes a Yolab, registras"). No se cortan
pausas dentro de una frase.
Corrección (borrador 2, "se ve cortado, muy abrupto"): cada frase se alarga 0,25 s al final
y 0,10 s al principio para no comerse colas; si en el original dos frases seguidas estaban
a menos de 0,6 s se dejan unidas tal cual, y si había más hueco se deja un respiro de ~0,35 s.
Sin fundidos donde el audio es continuo.
Uso (desde editor/): python3 scripts/yoler_cut.py
Necesita work/v5/enh.wav y work/v5/faces.json. Escribe public/yoler/edit.mp4 y src/yoler/edit.json.
"""
import json, os, subprocess
import numpy as np

SRC = "ref/video5.mp4"
# (inicio, fin, hablante). F = ella (izquierda), M = él (derecha)
SEGMENTS = [
    (0.70, 4.66, "F"),  # "Oye, yo veo que tú compartes mucho links en WhatsApp. ¿Ya activaste tu modo Yoler?"
    (4.74, 5.82, "M"),  # "¿Mi modo qué?"
    (5.98, 7.06, "F"),  # "Tu modo Yoler."
    (7.06, 8.30, "M"),  # "¿Qué es eso? ¿Cómo se come?"
    (8.52, 9.42, "F"),  # "¿Se come?"
    (11.40, 14.46, "F"),  # "No, es la nueva forma de recibir comisiones en Yolapp."
    (14.90, 15.52, "M"),  # "¿Comisiones?"
    (16.16, 16.76, "M"),  # "¿Recibir?"
    (16.88, 17.46, "M"),  # "Cuéntame."
    (22.28, 26.10, "F"),  # "Mira, eliges una causa que tenga habilitada la opción de monetizar."
    (27.04, 37.58, "F"),  # "Copias el link, lo compartes en tus redes… tú te llevas una comisión de lo que ellos donen."
    (38.12, 42.46, "M"),  # "Recibir comisión, compartir links, ¿y eso cómo se hace?"
    (43.12, 44.50, "F"),  # "Es súper sencillo,"
    (46.40, 52.62, "F"),  # "te metes a Yolapp, te registras, activas tu modo Yoler y comienzas a compartir la causa que más quieras."
    (52.62, 58.70, "M"),  # "Ok, Yolapp. Compárteme la liga, ¿cómo lo descargo? ¿Dónde lo hago?"
    (58.66, 62.80, "F"),  # "Claro que sí, mira, solamente métete a App Store y aquí está Yolapp."
    (63.28, 64.00, "M"),  # "Ok."
    (65.22, 65.94, "M"),  # "Descargando…"
    (66.52, 67.54, "M"),  # "¿Y es todo?"
    (67.60, 68.12, "F"),  # "Es todo."
    (68.12, 69.04, "M"),  # "¿Sólo comparto?"
    (69.04, 69.96, "F"),  # "Sólo compartes."
    (70.66, 72.64, "M"),  # "Genial, empezaremos a monetizar."
    (72.64, 74.60, "F"),  # "Empieza a monetizar desde ya."
]

faces = json.load(open("work/v5/faces.json"))
ft = np.array([f["t"] for f in faces])
LAST = {"F": None, "M": None}
def face_at(t, who):
    i = int(np.argmin(np.abs(ft - t)))
    cen = lambda c: (c[0] + c[2] / 2, c[1] + c[3] / 2)
    cand = [c for c in faces[i]["faces"] if c[3] >= 0.09 and (cen(c)[0] < 0.55 if who == "F" else cen(c)[0] > 0.45)]
    if not cand:
        return None
    if LAST[who] is None:
        f = (min if who == "F" else max)(cand, key=lambda c: cen(c)[0])
    else:
        lx, ly = LAST[who]
        f = min(cand, key=lambda c: (cen(c)[0] - lx) ** 2 + (cen(c)[1] - ly) ** 2)
    LAST[who] = cen(f)
    return (f[0] + f[2] / 2, f[1] + f[3] / 2, f[3])

def smooth_track(pts):
    arr = np.array(pts)
    for c in (1, 2, 3):
        v = arr[:, c]
        med = np.array([np.median(v[max(0, j - 3):j + 4]) for j in range(len(v))])
        n = min(9, len(med))
        pad = np.pad(med, (n // 2, n - 1 - n // 2), mode="edge")
        arr[:, c] = np.convolve(pad, np.ones(n) / n, mode="valid")
    return [[round(float(r[0]), 2), round(float(r[1]), 4), round(float(r[2]), 4), round(float(r[3]), 4)] for r in arr]

HEAD, TAIL, JOIN = 0.10, 0.25, 0.6
padded = []
for i, (a, b, s_) in enumerate(SEGMENTS):
    prev_b = SEGMENTS[i - 1][1] if i > 0 else -1
    next_a = SEGMENTS[i + 1][0] if i + 1 < len(SEGMENTS) else 1e9
    # unir con la siguiente si en el original iban seguidas (hueco corto y en orden)
    if 0 <= next_a - b <= JOIN:
        b2 = next_a
    else:
        b2 = min(b + TAIL, next_a) if next_a > b else b + TAIL
    if i > 0 and 0 <= a - prev_b <= JOIN:
        a2 = a  # ya viene pegada a la anterior
    else:
        a2 = max(a - HEAD, prev_b if 0 <= a - prev_b else a - HEAD)
    padded.append((a2, b2, s_))
pieces = [(round(a * 30) / 30, round(b * 30) / 30, s, i) for i, (a, b, s) in enumerate(padded)]
spans, cuts, tracks, acc = [], [], {"F": [], "M": []}, 0.0
for (a, b, spk, si) in pieces:
    spans.append({"start": round(acc, 3), "end": round(acc + b - a, 3), "src": a, "speaker": spk, "seg": si})
    for who in ("F", "M"):
        pts = [(acc + t - a, *p) for t in np.arange(a, b, 0.1) if (p := face_at(t, who))]
        if pts:
            tracks[who] += smooth_track(pts)
    acc += b - a
    cuts.append(round(acc, 3))
cuts = cuts[:-1]
os.makedirs("public/yoler", exist_ok=True)
os.makedirs("src/yoler", exist_ok=True)
json.dump({"duration": round(acc, 3), "cuts": cuts, "spans": spans, "trackF": tracks["F"], "trackM": tracks["M"]},
          open("src/yoler/edit.json", "w"), indent=0)

tmp = "work/v5/pieces"
os.makedirs(tmp, exist_ok=True)
lst = []
for i, (a, b, _, _) in enumerate(pieces):
    d = b - a
    out = f"{tmp}/p{i:02d}.mp4"
    cont_in = i > 0 and abs(pieces[i - 1][1] - a) < 0.02
    cont_out = i + 1 < len(pieces) and abs(pieces[i + 1][0] - b) < 0.02
    af = ([] if cont_in else ["afade=t=in:d=0.06"]) + ([] if cont_out else [f"afade=t=out:st={d - 0.08:.3f}:d=0.08"])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-i", SRC, "-ss", f"{a:.3f}", "-i", "work/v5/enh.wav", "-t", f"{d:.3f}",
                    "-map", "0:v:0", "-map", "1:a:0", "-vf", "fps=30,scale=1080:1920,setsar=1",
                    "-af", ",".join(af + ["aformat=channel_layouts=stereo", "aresample=48000"]),
                    "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-c:a", "pcm_s16le", out], check=True)
    lst.append(f"file '{os.path.abspath(out)}'")
open(f"{tmp}/list.txt", "w").write("\n".join(lst))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/list.txt",
                "-c:v", "libx264", "-crf", "21", "-preset", "slow", "-r", "30", "-c:a", "aac", "-b:a", "256k",
                "public/yoler/edit.mp4"], check=True)
print(f"{len(pieces)} tramos, duración {acc:.2f}s, {len(tracks['F'])}+{len(tracks['M'])} puntos de cara")
