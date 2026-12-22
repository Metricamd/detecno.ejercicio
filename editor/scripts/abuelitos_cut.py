"""Reel "Abuelitos: lo que de verdad necesitan" (ref/video6.mp4): selfie en el coche después de
la visita a la casa hogar "El Abuelo Feliz". Petición del usuario: SOLO cuando habla ella,
con una idea coherente y frases completas ("no cortes por cortar").

Tramos = frases enteras de ella, en orden. Se quitan las intervenciones de él, lo repetido y lo
accesorio. Dentro de una frase solo se acortan los titubeos de más de 0,7 s (a ~0,4 s, sin quitar
palabras). Mismas reglas de respiro que el reel "Modo Yoler" (colas de 0,25 s, sin fundidos
donde el audio es continuo).
Uso (desde editor/): python3 scripts/abuelitos_cut.py
Necesita work/v6/enh.wav y work/v6/faces.json. Escribe public/abuelitos/edit.mp4 y src/abuelitos/edit.json.
"""
import json, os, subprocess
import numpy as np
from faster_whisper.vad import get_speech_timestamps, VadOptions

SRC = "ref/video6.mp4"
# (inicio, fin, hablante). Solo ella (F).
SEGMENTS = [
    (0.00, 46.90, "F"),  # "Bueno, pues de ahorita que fuimos a la casa hogar del Abuelo Feliz… pañales, cosas de limpieza… pero en realidad… nos pedían frijoles, mollejas, que fuéramos a platicar un rato, que estuviéramos ahí, porque…" (termina en "porque" entero)
    (54.60, 62.30, "F"),  # "Ellos quieren pasar un buen rato, quieren platicar, quieren despejarse, que un día sea diferente a todos los demás."
    (149.40, 167.47, "F"),  # "Entonces ahorita nosotros vamos a crear una causa más en Yolapp a nombre de los abuelitos… una comida más elaborada que normalmente no les dan ahí."
    (179.90, 196.10, "F"),  # "Entonces estamos buscando hacer una causa para hacerles como una tipo posada… frijolitos, mollejas, tortillas con manteca."
    (197.55, 215.38, "F"),  # "Ahorita vamos a hacer una causa en Yolapp, espero que nos puedan ayudar… compartiendo el link… para que podamos hacerle esta comida que ellos piden."
    (227.00, 235.74, "F"),  # "Así es, entonces entra a Yolapp, si estás pasando por una situación así, sube tu causa, y si no, ayúdanos a compartir. Bye."
]

faces = json.load(open("work/v6/faces.json"))
ft = np.array([f["t"] for f in faces])
LAST = {"F": None, "M": None}
def face_at(t, who):
    """Ella = la cara más grande (está más cerca de la cámara del selfie), con continuidad."""
    i = int(np.argmin(np.abs(ft - t)))
    cen = lambda c: (c[0] + c[2] / 2, c[1] + c[3] / 2)
    cand = [c for c in faces[i]["faces"] if c[3] >= 0.15]
    if not cand:
        return None
    if LAST[who] is None:
        f = max(cand, key=lambda c: c[3])
    else:
        lx, ly = LAST[who]
        near = [c for c in cand if (cen(c)[0] - lx) ** 2 + (cen(c)[1] - ly) ** 2 < 0.06]
        f = max(near or cand, key=lambda c: c[3])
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

pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", "work/v6/enh.wav", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
xa = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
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
# titubeos > 0,7 s DENTRO de cada frase → respiro de ~0,4 s (sin quitar palabras)
split = []
for (a, b, s_) in padded:
    a = max(0.0, a)
    ts = get_speech_timestamps(xa[int(a * 16000):int(b * 16000)], VadOptions(threshold=0.5, min_silence_duration_ms=700, speech_pad_ms=0))
    sp = [(a + t["start"] / 16000, a + t["end"] / 16000) for t in ts]
    cur = a
    for (s0, e0), (s1, e1) in zip(sp, sp[1:]):
        split.append((cur, e0 + 0.2, s_))
        cur = s1 - 0.2
    split.append((cur, b, s_))
pieces = [(round(a * 30) / 30, round(b * 30) / 30, s, i) for i, (a, b, s) in enumerate(split)]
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
os.makedirs("public/abuelitos", exist_ok=True)
os.makedirs("src/abuelitos", exist_ok=True)
json.dump({"duration": round(acc, 3), "cuts": cuts, "spans": spans, "trackF": tracks["F"], "trackM": tracks["M"]},
          open("src/abuelitos/edit.json", "w"), indent=0)

tmp = "work/v6/pieces"
os.makedirs(tmp, exist_ok=True)
lst = []
for i, (a, b, _, _) in enumerate(pieces):
    d = b - a
    out = f"{tmp}/p{i:02d}.mp4"
    cont_in = i > 0 and abs(pieces[i - 1][1] - a) < 0.02
    cont_out = i + 1 < len(pieces) and abs(pieces[i + 1][0] - b) < 0.02
    af = ([] if cont_in else ["afade=t=in:d=0.06"]) + ([] if cont_out else [f"afade=t=out:st={d - 0.08:.3f}:d=0.08"])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-i", SRC, "-ss", f"{a:.3f}", "-i", "work/v6/enh.wav", "-t", f"{d:.3f}",
                    "-map", "0:v:0", "-map", "1:a:0", "-vf", "fps=30,scale=1080:1920,setsar=1",
                    "-af", ",".join(af + ["aformat=channel_layouts=stereo", "aresample=48000"]),
                    "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-c:a", "pcm_s16le", out], check=True)
    lst.append(f"file '{os.path.abspath(out)}'")
open(f"{tmp}/list.txt", "w").write("\n".join(lst))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/list.txt",
                "-c:v", "libx264", "-crf", "21", "-preset", "slow", "-r", "30", "-c:a", "aac", "-b:a", "256k",
                "public/abuelitos/edit.mp4"], check=True)
print(f"{len(pieces)} tramos, duración {acc:.2f}s, {len(tracks['F'])}+{len(tracks['M'])} puntos de cara")
