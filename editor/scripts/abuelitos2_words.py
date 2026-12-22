"""Palabras del reel "Abuelitos" (versión Instagram, 1.2×): transcripción del original (work/v6/words.json) pasada
al tiempo del reel ya acelerado (src/abuelitos2/edit.json, speed 1.2). Escribe src/abuelitos2/words.json."""
import json
E = json.load(open("src/abuelitos2/edit.json"))
W = json.load(open("work/v6/words.json"))
SP = E["speed"]
FIX = {"YOLAP": "Yolapp", "YOLAB,": "Yolapp,", "abuelo": "Abuelo", "feliz,": "Feliz,", "frijolitos,": "Frijolitos,",
       "Bye.": "¡Bye!", "Y": "y"}
out, seen = [], set()
SKIP_MS = {183140, 200860}  # "causa" y "que": quedan fuera del corte
for sp in E["spans"]:
    a = sp["src"]; b = a + (sp["end"] - sp["start"]) * SP
    for w in W:
        s, e = w["startMs"] / 1000, w["endMs"] / 1000
        if a - 0.35 <= s < b - 0.05 and e > a + 0.05 and w["startMs"] not in seen:
            seen.add(w["startMs"])
            if w["startMs"] in SKIP_MS:
                continue
            t = FIX.get(w["text"].strip(), w["text"].strip())
            if not t:
                continue
            out.append({"text": t, "start": round(sp["start"] + max(0, s - a) / SP, 3), "end": round(sp["start"] + (min(e, b) - a) / SP, 3), "speaker": "F"})
# Palabras que Whisper sitúa justo antes del inicio real (en el audio sí están): (texto, tiempo real en el original)
EXTRA = []
for t, src in EXTRA:
    for sp in E["spans"]:
        if sp["src"] <= src < sp["src"] + (sp["end"] - sp["start"]) * SP:
            st = sp["start"] + (src - sp["src"]) / SP
            out.append({"text": t, "start": round(st, 3), "end": round(st + 0.4, 3), "speaker": "F"})
out.sort(key=lambda w: w["start"])
json.dump(out, open("src/abuelitos2/words.json", "w"), ensure_ascii=False, indent=0)
print(len(out), "palabras")
