"""Palabras del reel "Yolapp sí cumple": transcripción del original (work/v7/words.json) pasada
al tiempo del reel ya acelerado (src/donativo/edit.json, speed 1.2). Escribe src/donativo/words.json."""
import json
E = json.load(open("src/donativo/edit.json"))
W = json.load(open("work/v7/words.json"))
SP = E["speed"]
FIX = {"Yolab": "Yolapp", "YOLAP": "Yolapp", "recuperando...": "", "aparte...": "aparte", "poder...": "poder", "hemodializado": "hemodializado.",
       "donativos": "donativos", "Y": "y"}
out, seen = [], set()
SKIP_MS = {70460}  # "tú" con tiempo erróneo de Whisper: se añade en EXTRA con su tiempo real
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
EXTRA = [("hacer", 20.12), ("estuvo", 62.33), ("Si", 70.74), ("tú", 70.98)]
for t, src in EXTRA:
    for sp in E["spans"]:
        if sp["src"] <= src < sp["src"] + (sp["end"] - sp["start"]) * SP:
            st = sp["start"] + (src - sp["src"]) / SP
            out.append({"text": t, "start": round(st, 3), "end": round(st + 0.4, 3), "speaker": "F"})
out.sort(key=lambda w: w["start"])
json.dump(out, open("src/donativo/words.json", "w"), ensure_ascii=False, indent=0)
print(len(out), "palabras")
