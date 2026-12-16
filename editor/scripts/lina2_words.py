"""Palabras del reel 2 de doña Lina de don Álvaro: transcripción completa del original (Whisper
large-v3, work/al4/words.json) pasada al tiempo del reel (src/lina2/edit.json).
Escribe src/lina2/words.json."""
import json
E = json.load(open("src/lina2/edit.json"))
W = json.load(open("work/al4/words.json"))
# Correcciones de lo que Whisper entiende mal en la voz de don Álvaro
FIX = {"Chichinocuerto,": "Chicxulub Puerto,", "Chichlú": "Chicxulub", "ay": "Ay,", "Ninguno,": "Ninguno,"}
DROP_AT = {(269.92, "ha")}  # "Chicxulub ha pegado con Progreso" → "Chicxulub, pegado con Progreso"
out = []
for sp in E["spans"]:
    if sp.get("mute"):  # b-roll sin voz: sin subtítulos
        continue
    a = sp["src"]; b = a + (sp["end"] - sp["start"])
    for w in W:
        s, e = w["startMs"] / 1000, w["endMs"] / 1000
        if a - 0.06 <= s < b - 0.05:
            t = w["text"].strip()
            if (round(s, 2), t) in DROP_AT:
                continue
            t = FIX.get(t, t)
            words = [t]
            dur = (min(e, b) - max(s, a)) / len(words)
            for k, tt in enumerate(words):
                st = sp["start"] + max(0, s - a) + k * dur
                out.append({"text": tt, "start": round(st, 3), "end": round(st + dur, 3), "speaker": sp["speaker"]})
json.dump(out, open("src/lina2/words.json", "w"), ensure_ascii=False, indent=0)
print(len(out), "palabras")
