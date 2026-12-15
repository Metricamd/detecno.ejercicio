"""Pasa las palabras de la transcripción completa del original (Whisper large-v3,
work/alv/words_large2.json) al tiempo del reel (src/alvaro/edit.json), con
correcciones de nombres. Escribe src/alvaro/words.json."""
import json
E = json.load(open("src/alvaro/edit.json"))
W = json.load(open("work/alv/words_large2.json"))
FIX = {"Japay,": "JAPAY,", "Tutuchú": "Tutul Xiu", "El": "el", "Ahí": "ahí", "Del": "del", "Pero": "pero",
       "Porque": "porque", "Voy": "voy", "Que": "que"}
SKIP = {"Ah,", "ajá", "¿Ah?", "Ajá."}  # muletillas de fondo del entrevistador
out = []
for sp in E["spans"]:
    a = sp["src"]; b = a + (sp["end"] - sp["start"])
    for w in W:
        s, e = w["startMs"] / 1000, w["endMs"] / 1000
        if a - 0.1 <= s < b - 0.05:
            t = FIX.get(w["text"].strip(), w["text"].strip())
            if t in SKIP:
                continue
            out.append({"text": t, "start": round(sp["start"] + max(0, s - a), 3),
                        "end": round(sp["start"] + min(e, b) - a, 3), "speaker": sp["speaker"]})
json.dump(out, open("src/alvaro/words.json", "w"), ensure_ascii=False, indent=0)
print(len(out), "palabras")
