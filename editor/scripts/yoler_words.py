"""Palabras del reel "Modo Yoler": transcripción completa del original (Whisper large-v3,
work/v5/words.json) pasada al tiempo del reel (src/yoler/edit.json). Escribe src/yoler/words.json."""
import json
E = json.load(open("src/yoler/edit.json"))
W = json.load(open("work/v5/words.json"))
FIX = {"YOLER?": "Yoler?", "YOLER.": "Yoler.", "YOLAP.": "Yolapp.", "Yolab,": "Yolapp,", "Yolab": "Yolapp",
       "Y": "y", "Dónde": "¿Dónde", "hago": "hago?", "descargo": "descargo?", "Empieza": "¡Empieza", "ya": "ya!",
       "Descargando": "Descargando…", "Ok": "Ok.", "Genial,": "¡Genial!", "Compárteme": "Compárteme"}
out = []
seen = set()  # una palabra en el borde de dos tramos solo se subtitula una vez
for sp in E["spans"]:
    a = sp["src"]; b = a + (sp["end"] - sp["start"])
    for w in W:
        s, e = w["startMs"] / 1000, w["endMs"] / 1000
        if a - 0.06 <= s < b - 0.05:
            if w["startMs"] in seen:
                continue
            seen.add(w["startMs"])
            t = w["text"].strip()
            t = FIX.get(t, t)
            out.append({"text": t, "start": round(sp["start"] + max(0, s - a), 3),
                        "end": round(sp["start"] + min(e, b) - a, 3), "speaker": sp["speaker"]})
json.dump(out, open("src/yoler/words.json", "w"), ensure_ascii=False, indent=0)
print(len(out), "palabras")
