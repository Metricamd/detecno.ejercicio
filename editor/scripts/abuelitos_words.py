"""Palabras del reel "Abuelitos": transcripción completa del original (Whisper large-v3,
work/v6/words.json) pasada al tiempo del reel (src/abuelitos/edit.json). Escribe src/abuelitos/words.json."""
import json
E = json.load(open("src/abuelitos/edit.json"))
W = json.load(open("work/v6/words.json"))
FIX = {"YOLAP": "Yolapp", "YOLAB,": "Yolapp,", "abuelo": "Abuelo", "feliz,": "Feliz,", "frijolitos,": "Frijolitos,",
       "Bye.": "¡Bye!", "Y": "y"}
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
json.dump(out, open("src/abuelitos/words.json", "w"), ensure_ascii=False, indent=0)
print(len(out), "palabras")
