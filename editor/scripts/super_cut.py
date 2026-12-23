"""Reel "Al súper para los abuelitos" (ref/video8.mp4): ella presenta, montaje de compras en el
súper y cierre en selfie "gracias a sus donaciones".

Tramos con su propia velocidad (borrador 2: todo un 20 % más rápido, pedido del usuario): lo hablado
a 1.2×; el recorrido de compras a 1.92× (atempo: el
audio del súper se oye acelerado pero sin voz de ardilla, y más bajo para que mande la música).
Uso (desde editor/): python3 scripts/super_cut.py
Necesita work/v8/enh.wav. Escribe public/super/edit.mp4 y src/super/edit.json.
"""
import json, os, subprocess

SRC = "ref/video8.mp4"
# (inicio, fin, velocidad, volumen, tipo)
SEGMENTS = [
    (0.00, 7.95, 1.2, 1.0, "voz"),  # "Venimos al supermercado para poder grabar todo lo que le compramos a los viejitos… Acompáñenme a ver qué tanto llevamos."
    (7.95, 43.35, 1.92, 0.45, "compras"),  # recorrido: pañales ("hombre y mujer, ¿no?"), pasta, jabón, limpiadores, shampoo, toallitas, papel
    (44.06, 52.30, 1.2, 1.0, "voz"),  # (sin "Hola", que caía sobre el carrito) "venimos a comprar aquí en el súper los insumos para la casa de abuelitos en Mérida y todo gracias a sus donaciones. Así es."
]
spans, acc = [], 0.0
for i, (a, b, sp, vol, kind) in enumerate(SEGMENTS):
    d = (b - a) / sp
    spans.append({"start": round(acc, 3), "end": round(acc + d, 3), "src": a, "speed": sp, "kind": kind, "seg": i})
    acc += d
os.makedirs("public/super", exist_ok=True)
os.makedirs("src/super", exist_ok=True)
json.dump({"duration": round(acc, 3), "spans": spans}, open("src/super/edit.json", "w"), indent=1)

tmp = "work/v8/pieces"
os.makedirs(tmp, exist_ok=True)
lst = []
for i, (a, b, sp, vol, kind) in enumerate(SEGMENTS):
    d = b - a
    out = f"{tmp}/p{i:02d}.mp4"
    af = ["afade=t=in:d=0.05", f"afade=t=out:st={d - 0.08:.3f}:d=0.08", f"atempo={sp}", f"volume={vol}", "aformat=channel_layouts=stereo", "aresample=48000"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{d:.3f}", "-i", SRC, "-ss", f"{a:.3f}", "-t", f"{d:.3f}", "-i", "work/v8/enh.wav",
                    "-map", "0:v:0", "-map", "1:a:0", "-vf", f"setpts=PTS/{sp},fps=30,scale=1080:1920,setsar=1",
                    "-af", ",".join(af), "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-c:a", "pcm_s16le", out], check=True)
    lst.append(f"file '{os.path.abspath(out)}'")
open(f"{tmp}/list.txt", "w").write("\n".join(lst))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/list.txt",
                "-c:v", "libx264", "-crf", "21", "-preset", "slow", "-r", "30", "-c:a", "aac", "-b:a", "256k", "public/super/edit.mp4"], check=True)
print(f"duración {acc:.2f}s")
