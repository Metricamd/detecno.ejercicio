"""Palabras del reel "Al súper" en el tiempo del reel (cada tramo con su velocidad). Escribe src/super/words.json."""
import json
E = json.load(open("src/super/edit.json"))
W = json.load(open("work/v8/words.json"))
FIX = {"viejitos": "viejitos", "hogar.": "hogar.", "súper": "súper"}
out = []
FIX_AT = {5.36: "casa"}  # dice "casa hogar"; Whisper entiende "causa"
for sp in E["spans"]:
    a, s_ = sp["src"], sp["speed"]
    b = a + (sp["end"] - sp["start"]) * s_
    for w in W:
        st, en = w["startMs"] / 1000, w["endMs"] / 1000
        if a <= st < b:
            txt = FIX_AT.get(round(st, 2), FIX.get(w["text"].strip(), w["text"].strip()))
            out.append({"text": txt, "start": round(sp["start"] + (st - a) / s_, 3),
                        "end": round(sp["start"] + (min(en, b) - a) / s_, 3), "speaker": "F"})
json.dump(out, open("src/super/words.json", "w"), ensure_ascii=False, indent=0)
print(len(out), "palabras")
