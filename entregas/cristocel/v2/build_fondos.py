"""Genera los fondos v2 (1920x1080) del manual Cristocel.
Cada fondo respeta las posiciones del texto editable que vive en Canva.
Salida: v2/fondos/pXX.html  -> render con render.js -> v2/fondos/pXX.jpg
"""
import os, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "v2" / "fondos"
OUT.mkdir(parents=True, exist_ok=True)

def u(rel):
    return (ROOT / rel).as_uri()

LOGO = {k: u(f"logos/cristocel-{k}.png") for k in [
    "horizontal-azul", "horizontal-blanco", "horizontal-negro",
    "isotipo-azul", "isotipo-blanco", "isotipo-negro",
    "logotipo-azul", "logotipo-blanco", "logotipo-negro"]}
IL = lambda n: u(f"v2/ilustraciones/{n}.png")

# Paleta v2
MED, LEON, ELEC, CIELO, TURQ, AMBAR, CREMA = "#0A1630", "#1C4678", "#2F6BFF", "#A9C8FF", "#2BA39B", "#F4B63F", "#F7F3EC"

FONT = lambda w: (ROOT / "v2" / "fonts" / f"Causten-{w}.otf").as_uri()
FACES = "".join(f"@font-face{{font-family:Causten;font-weight:{n};src:url('{FONT(w)}')}}" for w, n in [("Thin",100),("Light",300),("Regular",400),("ExtraBold",800)])

CSS = FACES + f"""
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:Montserrat}}
.abs{{position:absolute}}
.light{{background:
  radial-gradient(900px 600px at 96% -6%, rgba(47,107,255,.17), transparent 60%),
  radial-gradient(700px 500px at -4% 104%, rgba(43,163,155,.13), transparent 60%),
  radial-gradient(600px 420px at 62% 112%, rgba(244,182,63,.13), transparent 60%),
  {CREMA};}}
.dark{{background:
  radial-gradient(900px 700px at 82% 18%, rgba(47,107,255,.50), transparent 60%),
  radial-gradient(700px 600px at 4% 96%, rgba(43,163,155,.30), transparent 60%),
  radial-gradient(500px 400px at 50% 50%, rgba(28,70,120,.35), transparent 70%),
  linear-gradient(155deg, #071026 0%, {MED} 40%, #10285A 100%);}}
.grid::before{{content:"";position:absolute;inset:0;
  background-image:linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px),
                   linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px);
  background-size:96px 96px;
  -webkit-mask-image:radial-gradient(1200px 800px at 70% 30%, #000 30%, transparent 80%);}}
.card{{position:absolute;background:#fff;border-radius:28px;
  box-shadow:0 30px 60px -30px rgba(10,22,48,.25), 0 2px 6px rgba(10,22,48,.04);
  border:1px solid rgba(10,22,48,.06)}}
.glass{{position:absolute;border-radius:28px;
  background:linear-gradient(150deg, rgba(255,255,255,.14), rgba(255,255,255,.04));
  border:1px solid rgba(255,255,255,.18);
  box-shadow:0 30px 80px -30px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.18);
  backdrop-filter:blur(24px)}}
.pill{{position:absolute;height:8px;border-radius:8px;
  background:linear-gradient(90deg,{ELEC},{TURQ})}}
.img{{position:absolute;object-fit:cover;border-radius:28px}}
.fit{{position:absolute;object-fit:contain}}
.orb{{position:absolute;border-radius:50%;filter:blur(60px)}}
.chip{{position:absolute;display:flex;align-items:center;gap:14px;padding:14px 22px 14px 14px;
  border-radius:999px;font:600 22px Poppins;color:#fff;
  background:linear-gradient(150deg, rgba(255,255,255,.20), rgba(255,255,255,.06));
  border:1px solid rgba(255,255,255,.25);backdrop-filter:blur(18px);
  box-shadow:0 20px 50px -20px rgba(0,0,0,.6)}}
.chip img{{width:54px;height:54px;object-fit:contain}}
.lchip{{position:absolute;display:flex;align-items:center;gap:12px;padding:12px 20px 12px 12px;
  border-radius:999px;font:600 20px Poppins;color:{MED};background:#fff;
  box-shadow:0 20px 40px -20px rgba(10,22,48,.35)}}
.lchip img{{width:46px;height:46px;object-fit:contain}}
.tile{{position:absolute;border-radius:22px;background:#fff;display:flex;align-items:center;justify-content:center;
  box-shadow:0 18px 30px -18px rgba(10,22,48,.35);border:1px solid rgba(10,22,48,.06)}}
.tile img{{width:78%;height:78%;object-fit:contain}}
"""

def page(cls, body):
    return f"<!doctype html><html><head><meta charset='utf-8'><style>{CSS}</style></head><body class='{cls}'>{body}</body></html>"

def box(t, l, w, h, cls="card", extra=""):
    return f"<div class='{cls}' style='top:{t}px;left:{l}px;width:{w}px;height:{h}px;{extra}'></div>"

def img(src, t, l, w, h, cls="img", extra=""):
    return f"<img class='{cls}' src='{src}' style='top:{t}px;left:{l}px;width:{w}px;height:{h}px;{extra}'>"

def light_frame(extra=""):
    return (f"<div class='pill' style='top:205px;left:112px;width:72px'></div>"
            f"<div class='abs' style='top:1002px;left:112px;width:1696px;height:1px;background:rgba(10,22,48,.12)'></div>"
            + img(LOGO['isotipo-azul'], 1012, 1780, 28, 29, "fit") + extra)

def dark_frame(logo=True):
    s = ("<div class='abs' style='top:1002px;left:112px;width:1696px;height:1px;background:rgba(255,255,255,.14)'></div>"
         + img(LOGO['isotipo-blanco'], 1012, 1780, 28, 29, "fit", "opacity:.7"))
    return s

def logo_top(h=50, t=84, l=112):
    w = round(h * 3740 / 772)
    return img(LOGO['horizontal-blanco'], t, l, w, h, "fit")

def dark_page_frame(pill=True):
    return ((f"<div class='pill' style='top:205px;left:112px;width:72px'></div>" if pill else "") + dark_frame())

pages = {}

# ---------- P1 Portada ----------
pages[1] = page("dark grid", "".join([
    "<div class='orb' style='top:620px;left:1180px;width:700px;height:320px;background:rgba(43,163,155,.45)'></div>",
    logo_top(66, 90, 112),
    img(IL('mujer-sf'), 170, 1130, 820, 877, "fit"),
    f"<div class='chip' style='top:150px;left:1380px'><img src='{IL('icono-chat')}'>Cerca de lo que importa</div>",
    f"<div class='chip' style='top:820px;left:1500px'><img src='{IL('icono-senal')}'>Conexión total</div>",
    f"<div class='pill' style='top:540px;left:112px;width:120px'></div>",
    "<div class='abs' style='top:1002px;left:112px;width:1000px;height:1px;background:rgba(255,255,255,.14)'></div>",
]))

# ---------- P2 Contenido ----------
icons = ['icono-escudo','icono-sim','icono-tienda','icono-ahorro','icono-chat','icono-esim','icono-senal']
rows = ""
for i, ic in enumerate(icons):
    t = 260 + 96 * i
    rows += f"<div class='tile' style='top:{t-4}px;left:112px;width:72px;height:72px'><img src='{IL(ic)}'></div>"
    rows += f"<div class='abs' style='top:{t+80}px;left:210px;width:1470px;height:1px;background:rgba(10,22,48,.10)'></div>"
pages[2] = page("light", rows + light_frame()
    + "<div class='orb' style='top:120px;left:1620px;width:300px;height:300px;background:rgba(47,107,255,.18)'></div>")

# ---------- Separadores ----------
def divider(art):
    return page("dark grid", logo_top() + art + dark_frame()
                + "<div class='pill' style='top:590px;left:112px;width:96px'></div>")

def big_ill(name, t, l, w, h):
    return img(IL(name), t, l, w, h, "fit")

glow = lambda t,l,w,h,c: f"<div class='orb' style='top:{t}px;left:{l}px;width:{w}px;height:{h}px;background:{c}'></div>"

pages[3] = divider(glow(700,1150,700,260,"rgba(43,163,155,.5)") + big_ill('familia-sf', 170, 1040, 860, 816)
                   + f"<div class='chip' style='top:150px;left:1500px'><img src='{IL('icono-chat')}'>Familia conectada</div>")
pages[6] = divider(glow(300,1250,520,520,"rgba(47,107,255,.55)")
                   + box(220, 1160, 640, 640, "glass", "border-radius:48px")
                   + img(LOGO['isotipo-blanco'], 330, 1300, 360, 370, "fit")
                   + "<div class='abs' style='top:900px;left:1160px;width:640px;text-align:center;font:500 22px Poppins;color:rgba(255,255,255,.6);letter-spacing:6px'>LEÓN DE JUDÁ · ISOTIPO</div>")
pages[11] = divider(glow(650,1250,600,300,"rgba(43,163,155,.45)") + big_ill('asesor-sf', 110, 1250, 560, 925)
                    + f"<div class='chip' style='top:300px;left:1000px'><img src='{IL('icono-sim')}'>Kit de bienvenida</div>")
sw = ""
for i, c in enumerate([LEON, ELEC, TURQ, AMBAR, CREMA]):
    sw += f"<div class='abs' style='top:{200+i*90}px;left:{1040+i*60}px;width:520px;height:330px;border-radius:36px;background:linear-gradient(150deg,{c},{c}dd);box-shadow:0 40px 80px -30px rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.2)'></div>"
pages[17] = divider(sw)
pages[20] = divider(glow(300,1200,600,500,"rgba(47,107,255,.45)")
                    + "<div class='abs' style='top:130px;left:1120px;font:800 520px/1 Causten;letter-spacing:-20px;background:linear-gradient(160deg,#fff 20%,#7FA6FF 70%,#2BA39B);-webkit-background-clip:text;color:transparent'>Aa</div>"
                    + "<div class='abs' style='top:760px;left:1150px;font:400 44px Causten;color:rgba(255,255,255,.55)'>Causten</div>")
ic4 = [('icono-escudo',170,1240,300),('icono-senal',150,1610,230),('icono-ahorro',560,1300,260),('icono-esim',480,1620,260),('icono-soporte',800,1560,170)]
pages[23] = divider(glow(300,1200,600,500,"rgba(47,107,255,.45)") + "".join(
    box(t-20, l-20, s+40, s+40, "glass", "border-radius:44px") + img(IL(n), t, l, s, s, "fit") for n,t,l,s in ic4))
pages[27] = divider(glow(680,1150,700,260,"rgba(43,163,155,.5)") + big_ill('mujer-sf', 180, 1120, 800, 856)
                    + f"<div class='chip' style='top:230px;left:1060px'><img src='{IL('icono-tienda')}'>Siempre cerca</div>")

# ---------- P4 Concepto ----------
pages[4] = page("light", light_frame()
    + box(250, 1120, 688, 640, "abs", f"border-radius:40px;background:linear-gradient(160deg,{LEON},{MED});overflow:hidden;box-shadow:0 40px 80px -30px rgba(10,22,48,.5)")
    + glow(560, 1200, 520, 260, "rgba(43,163,155,.55)")
    + big_ill('familia-sf', 330, 1150, 640, 607)
    + f"<div class='chip' style='top:282px;left:1150px;padding:16px 26px'><img src='{LOGO['isotipo-blanco']}' style='width:40px;height:41px'>Conexión con propósito</div>")

# ---------- P5 Valores ----------
vals = [(290,112,'icono-senal'),(290,1008,'icono-escudo'),(560,112,'icono-chat'),(560,1008,'icono-soporte')]
pages[5] = page("light", light_frame() + "".join(
    box(t, l, 800, 236) + img(IL(ic), t+38, l+800-200, 160, 160, "fit") for t,l,ic in vals))

# ---------- P7 Anatomía ----------
lw, lh = 1000, round(1000*772/3740)
p7 = light_frame() + box(250, 112, 1696, 360, "card", "border-radius:36px")
p7 += img(LOGO['horizontal-azul'], 330, 460, lw, lh, "fit")
# guías: isotipo (aprox 20% izq), logotipo (centro), descriptor (abajo der)
for x, w in [(460, 200), (680, 780), (1050, 410)]:
    pass
dots = [(460+100, 330+lh+30), (460+600, 330+lh*0.45), (460+760, 330+lh+30)]
cards = []
for (dx, dy), (ct, cl) in zip(dots, cards):
    p7 += f"<div class='abs' style='top:{dy-9}px;left:{dx-9}px;width:18px;height:18px;border-radius:50%;background:{ELEC};box-shadow:0 0 0 8px rgba(47,107,255,.18)'></div>"
p7 += "".join(box(650, l, 544, 260) for l in (112,688,1264))
pages[7] = page("light", p7)

# ---------- P8 Construcción ----------
pages[8] = page("light", light_frame()
    + box(260, 112, 700, 680, "abs", f"border-radius:36px;background:linear-gradient(160deg,{LEON},{MED});box-shadow:0 40px 80px -30px rgba(10,22,48,.5)")
    + img(u('graficos/reticula-isotipo.png'), 300, 152, 620, 600, "fit", "border-radius:20px;background:#fff")
    + box(260, 860, 948, 310))

# ---------- P9 Área de protección ----------
pages[9] = page("light", light_frame()
    + box(270, 112, 1696, 520, "card", "border-radius:36px")
    + img(u('graficos/area-proteccion.png'), 290, 480, 960, 480, "fit"))

# ---------- P10 Tamaños mínimos ----------
p10 = light_frame()
for l in (112, 688, 1264):
    p10 += box(320, l, 544, 330)
p10 += img(LOGO['horizontal-azul'], 548, 152, 230, round(230*772/3740), "fit")
p10 += img(LOGO['isotipo-azul'], 540, 730, 64, 66, "fit")
p10 += f"<div class='tile' style='top:540px;left:1306px;width:72px;height:72px;background:{LEON}'><img src='{LOGO['isotipo-blanco']}'></div>"
p10 += f"<div class='tile' style='top:552px;left:1398px;width:48px;height:48px;background:{LEON};border-radius:12px'><img src='{LOGO['isotipo-blanco']}'></div>"
p10 += f"<div class='tile' style='top:560px;left:1466px;width:32px;height:32px;background:{LEON};border-radius:8px'><img src='{LOGO['isotipo-blanco']}'></div>"
pages[10] = page("light", p10)

# ---------- P12 Versiones ----------
p12 = light_frame()
specs = [(112, 'horizontal-azul', 400), (688, 'isotipo-azul', 150), (1264, 'logotipo-azul', 380)]
for l, k, w in specs:
    p12 += box(290, l, 544, 340)
    ratio = {'horizontal-azul': 772/3740, 'isotipo-azul': 772/752, 'logotipo-azul': 772/2884}[k]
    h = round(w*ratio)
    p12 += img(LOGO[k], 290 + (340-h)//2, l + (544-w)//2, w, h, "fit")
pages[12] = page("light", p12)

# ---------- P13 Cromáticas ----------
p13 = light_frame()
for l, bg, k in [(112, '#FFFFFF', 'horizontal-azul'), (688, LEON, 'horizontal-blanco'), (1264, '#EDEFF3', 'horizontal-negro')]:
    p13 += box(290, l, 544, 400, "card", f"background:{bg}")
    w = 400; h = round(w*772/3740)
    p13 += img(LOGO[k], 290 + (400-h)//2, l + 72, w, h, "fit")
pages[13] = page("light", p13)

# ---------- P14 Fondos correctos ----------
p14 = light_frame()
for l, bg, k in zip([112, 444, 776, 1108, 1440], ['#FFFFFF', '#E9EDF3', LEON, MED, 'foto'], ['horizontal-azul','horizontal-azul','horizontal-blanco','horizontal-blanco','horizontal-blanco']):
    if bg == 'foto':
        p14 += img(u('graficos/foto-referencia.jpg'), 290, l, 316, 400, "img", "box-shadow:0 30px 60px -30px rgba(10,22,48,.35)")
        p14 += box(290, l, 316, 400, "abs", "border-radius:28px;background:linear-gradient(180deg,rgba(10,22,48,.15),rgba(10,22,48,.55))")
    else:
        p14 += box(290, l, 316, 400, "card", f"background:{bg}")
    p14 += img(LOGO[k], 290 + 200 - 27, l + 28, 260, 54, "fit")
pages[14] = page("light", p14)

# ---------- P15 Incorrectos ----------
p15 = light_frame()
inc = ['deformar','rotar','color','sombra','reordenar','fondo','contraste','contorno','opacidad']
k = 0
for t in (285, 475, 665):
    for l in (112, 688, 1264):
        p15 += box(t, l, 544, 168, "card", "border-radius:24px")
        p15 += img(u(f'graficos/incorrecto-{inc[k]}.jpg'), t+14, l+14, 140, 140, "img", "border-radius:16px")
        p15 += f"<div class='abs' style='top:{t+20}px;left:{l+124}px;width:26px;height:26px;border-radius:50%;background:#E5484D;color:#fff;font:700 18px/26px Poppins;text-align:center'>×</div>"
        k += 1
pages[15] = page("light", p15)

# ---------- P16 Dónde sí / no ----------
pages[16] = page("light", light_frame()
    + box(270, 112, 780, 620, "card", "border-radius:36px")
    + box(270, 1028, 780, 620, "card", "border-radius:36px;background:#FFF5F5;border-color:rgba(229,72,77,.15)")
    + "<div class='abs' style='top:300px;left:800px;width:64px;height:64px;border-radius:50%;background:#1FAF6B;color:#fff;font:700 36px/64px Poppins;text-align:center'>✓</div>"
    + "<div class='abs' style='top:300px;left:1716px;width:64px;height:64px;border-radius:50%;background:#E5484D;color:#fff;font:700 40px/62px Poppins;text-align:center'>×</div>")

# ---------- P18 Paleta principal ----------
pages[18] = page("light", light_frame()
    + box(270, 112, 1060, 570, "abs", f"border-radius:36px;background:linear-gradient(150deg,#2A5C99,{LEON} 55%,#13335C);box-shadow:0 40px 80px -30px rgba(28,70,120,.6)")
    + img(LOGO['isotipo-blanco'], 440, 930, 210, 216, "fit", "opacity:.12")
    + box(270, 1212, 596, 570, "card", "border-radius:36px"))

# ---------- P19 Paleta secundaria ----------
p19 = light_frame()
for l, c in zip([112, 444, 776, 1108, 1440], [MED, ELEC, TURQ, AMBAR, CREMA]):
    p19 += box(290, l, 316, 380, "abs", f"border-radius:28px;background:linear-gradient(160deg,{c},{c}e6);box-shadow:0 30px 60px -30px rgba(10,22,48,.35);border:1px solid rgba(10,22,48,.08)")
pages[19] = page("light", p19)

# ---------- P21 Causten ----------
pages[21] = page("light", light_frame()
    + f"<div class='abs' style='top:200px;left:1330px;font:800 400px/1 Causten;letter-spacing:-14px;background:linear-gradient(160deg,{LEON},{ELEC});-webkit-background-clip:text;color:transparent'>Aa</div>"
    + box(590, 760, 1048, 300))

# ---------- P22 Causten jerarquías ----------
p22 = light_frame()
for t in (612, 704, 796, 880):
    p22 += f"<div class='abs' style='top:{t}px;left:112px;width:1696px;height:1px;background:rgba(10,22,48,.10)'></div>"
pages[22] = page("light", p22)

# ---------- P24 Patrón ----------
pages[24] = page("light", light_frame()
    + img(u('graficos/patron-isotipo.jpg'), 270, 112, 840, 620, "img", "box-shadow:0 40px 80px -30px rgba(10,22,48,.4)")
    + box(270, 1010, 798, 620))

# ---------- P25 Fotografía ----------
pages[25] = page("light", light_frame()
    + img(u('graficos/estilo-fotografico.jpg'), 260, 112, 900, 660, "img", "box-shadow:0 40px 80px -30px rgba(10,22,48,.4)")
    + box(260, 1050, 758, 660))

# ---------- P26 Tono ----------
p26 = light_frame()
for l, ic in zip((112, 688, 1264), ('icono-chat', 'icono-sim', 'icono-escudo')):
    p26 += box(300, l, 544, 450)
    p26 += f"<div class='abs' style='top:560px;left:{l+40}px;font:700 160px/1 Montserrat;color:rgba(47,107,255,.10)'>“</div>"
    p26 += img(IL(ic), 560, l+544-200, 160, 160, "fit")
pages[26] = page("light", p26)

# ---------- P28–36 Aplicaciones (oscuras) ----------
mocks = {28:'mockups/papeleria.jpg',29:'mockups/fachada.jpg',30:'mockups/sim-empaque.jpg',31:'mockups/app.jpg',
         32:'mockups/uniforme.jpg',33:'mockups/espectacular.jpg',34:'mockups/merch.jpg',35:'mockups/vehiculo.jpg',
         36:'referencias/campana.webp.png'}
app_icons = {28:'icono-sim',29:'icono-tienda',30:'icono-sim',31:'icono-chat',32:'icono-soporte',33:'icono-senal',34:'icono-ahorro',35:'icono-esim',36:'icono-chat'}
for p, m in mocks.items():
    pages[p] = page("dark grid", dark_page_frame()
        + img(u(m), 250, 112, 1100, 680, "img", "box-shadow:0 50px 100px -30px rgba(0,0,0,.7);border:1px solid rgba(255,255,255,.12)")
        + box(330, 1250, 600, 460, "glass")
        + img(IL(app_icons[p]), 230, 1660, 170, 170, "fit", "filter:drop-shadow(0 20px 30px rgba(0,0,0,.5))"))

# ---------- P37 Gracias ----------
pages[37] = page("dark grid", logo_top(63, 100, 112)
    + glow(700,1150,700,260,"rgba(43,163,155,.5)") + big_ill('familia-sf', 300, 1160, 740, 702)
    + "<div class='pill' style='top:520px;left:112px;width:120px'></div>"
    + "<div class='abs' style='top:1002px;left:112px;width:900px;height:1px;background:rgba(255,255,255,.14)'></div>")

for n, html in pages.items():
    (OUT / f"p{n:02d}.html").write_text(html, encoding="utf-8")
print("ok", sorted(pages))
