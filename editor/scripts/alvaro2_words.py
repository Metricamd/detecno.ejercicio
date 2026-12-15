"""Palabras del reel 2 de don Álvaro: transcripción completa del original (Whisper
large-v3, work/al2/words.json) pasada al tiempo del reel (src/alvaro2/edit.json).
Escribe src/alvaro2/words.json."""
import json
E = json.load(open("src/alvaro2/edit.json"))
W = json.load(open("work/al2/words.json"))
# Correcciones de lo que Whisper entiende mal en la voz de don Álvaro
FIX = {"media": "Mérida", "Tutusiu,": "Tutul Xiu,", "computable,": "potable,", "Quedo": "quedo",
       "Y": "y", "Entonces": "entonces", "Pues": "pues", "Soy": "soy"}
DROP_AT = {(107.30, "la"), (68.32, "le"), (23.28, "pues")}  # "la computable" → "el agua potable"; "le carezco"; "pues pues"
out = []
for sp in E["spans"]:
    a = sp["src"]; b = a + (sp["end"] - sp["start"])
    for w in W:
        s, e = w["startMs"] / 1000, w["endMs"] / 1000
        if a - 0.06 <= s < b - 0.05:
            t = w["text"].strip()
            if (round(s, 2), t) in DROP_AT:
                continue
            t = FIX.get(t, t)
            words = [t]
            if t == "potable,":
                words = ["el", "agua", "potable,"]
            dur = (min(e, b) - max(s, a)) / len(words)
            for k, tt in enumerate(words):
                st = sp["start"] + max(0, s - a) + k * dur
                out.append({"text": tt, "start": round(st, 3), "end": round(st + dur, 3), "speaker": sp["speaker"]})
json.dump(out, open("src/alvaro2/words.json", "w"), ensure_ascii=False, indent=0)
print(len(out), "palabras")
