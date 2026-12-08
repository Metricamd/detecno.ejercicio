"""Genera el Manual de Identidad de Cristocel como PPTX editable (para importar a Canva)."""
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from PIL import Image
import os

BASE = os.path.dirname(os.path.abspath(__file__))
L = os.path.join(BASE, "logos")
G = os.path.join(BASE, "graficos")
M = os.path.join(BASE, "mockups")

AZUL = RGBColor(0x1C, 0x46, 0x78)
NOCHE = RGBColor(0x14, 0x2E, 0x58)
CIELO = RGBColor(0x41, 0x8F, 0xDE)
DORADO = RGBColor(0xC9, 0xA2, 0x4B)
PERLA = RGBColor(0xF2, 0xF4, 0xF7)
GRAFITO = RGBColor(0x2B, 0x2F, 0x36)
BLANCO = RGBColor(0xFF, 0xFF, 0xFF)
GRIS = RGBColor(0x6B, 0x72, 0x80)
ROJO = RGBColor(0xD6, 0x28, 0x28)
VERDE = RGBColor(0x28, 0xA0, 0x5A)

TIT = "Montserrat"
TXT = "Poppins"

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
SW, SH = 13.333, 7.5
BLANK = prs.slide_layouts[6]
page_no = [0]


def new_slide(bg=BLANCO):
    s = prs.slides.add_slide(BLANK)
    s.background.fill.solid()
    s.background.fill.fore_color.rgb = bg
    page_no[0] += 1
    return s


def rect(s, x, y, w, h, color, shape=MSO_SHAPE.RECTANGLE, line=None):
    r = s.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    r.fill.solid()
    r.fill.fore_color.rgb = color
    if line:
        r.line.color.rgb = line
        r.line.width = Pt(1)
    else:
        r.line.fill.background()
    r.shadow.inherit = False
    from pptx.oxml.ns import qn
    st = r._element.find(qn("p:style"))
    if st is not None:
        r._element.remove(st)
    return r


def text(s, x, y, w, h, runs, size=14, color=GRAFITO, font=TXT, bold=False,
         align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, spacing=1.15, space_after=6):
    """runs: str (paragraphs split by \n) or list of paragraphs, each a list of (txt, overrides)."""
    tb = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = Inches(0)
    tf.margin_top = tf.margin_bottom = Inches(0)
    if isinstance(runs, str):
        runs = [[(p, {})] for p in runs.split("\n")]
    for i, para in enumerate(runs):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        p.line_spacing = spacing
        p.space_after = Pt(space_after)
        for t, o in para:
            r = p.add_run()
            r.text = t
            f = r.font
            f.name = o.get("font", font)
            f.size = Pt(o.get("size", size))
            f.bold = o.get("bold", bold)
            f.color.rgb = o.get("color", color)
    return tb


def _jpg(path):
    j = path[:-4] + ".jpg"
    return j if path.endswith(".png") and os.path.exists(j) else path


def img(s, path, x, y, w=None, h=None):
    path = _jpg(path)
    """Place image; if both w and h given, fit inside the box (contain) and center."""
    iw, ih = Image.open(path).size
    if w and h:
        r = min(w / iw, h / ih)
        nw, nh = iw * r, ih * r
        x, y, w, h = x + (w - nw) / 2, y + (h - nh) / 2, nw, nh
    elif w:
        h = w * ih / iw
    else:
        w = h * iw / ih
    return s.shapes.add_picture(path, Inches(x), Inches(y), Inches(w), Inches(h))


def img_cover(s, path, x, y, w, h):
    """Place image filling the box (cover), cropping the excess."""
    path = _jpg(path)
    iw, ih = Image.open(path).size
    pic = s.shapes.add_picture(path, Inches(x), Inches(y), Inches(w), Inches(h))
    box, im = w / h, iw / ih
    if im > box:
        c = (1 - box / im) / 2
        pic.crop_left = pic.crop_right = c
    else:
        c = (1 - im / box) / 2
        pic.crop_top = pic.crop_bottom = c
    return pic


def header(s, section, title, dark=False):
    c = BLANCO if dark else AZUL
    text(s, 0.7, 0.55, 8, 0.3, section.upper(), size=10, color=CIELO if not dark else DORADO,
         font=TIT, bold=True)
    text(s, 0.7, 0.85, 11.5, 0.9, title, size=30, color=c, font=TIT, bold=True)
    footer(s, dark)


def footer(s, dark=False):
    c = BLANCO if dark else GRIS
    logo = os.path.join(L, "cristocel-isotipo-blanco.png" if dark else "cristocel-isotipo-azul.png")
    img(s, logo, 0.7, 6.85, h=0.32)
    text(s, 1.15, 6.9, 6, 0.3, "Cristocel · Manual de identidad de marca", size=9, color=c)
    text(s, 11.6, 6.9, 1.0, 0.3, f"{page_no[0]:02d}", size=9, color=c, align=PP_ALIGN.RIGHT,
         font=TIT, bold=True)


def section_divider(num, title, subtitle):
    s = new_slide(AZUL)
    img_cover(s, os.path.join(G, "patron-isotipo.png"), 0, 0, SW, SH)
    text(s, 0.9, 1.75, 4, 1.6, num, size=96, color=DORADO, font=TIT, bold=True)
    text(s, 0.9, 3.75, 10, 1.0, title, size=44, color=BLANCO, font=TIT, bold=True)
    text(s, 0.9, 4.65, 8, 0.8, subtitle, size=16, color=BLANCO)
    footer(s, dark=True)
    return s


def bullets(s, x, y, w, h, items, size=13, color=GRAFITO, marker="•", mcolor=CIELO):
    paras = [[(f"{marker}  ", {"color": mcolor, "bold": True}), (t, {})] for t in items]
    return text(s, x, y, w, h, paras, size=size, color=color, space_after=8)


# ---------------------------------------------------------------- 1. Portada
s = new_slide(AZUL)
img_cover(s, os.path.join(G, "patron-isotipo.png"), 0, 0, SW, SH)
rect(s, 0, 6.3, SW, 1.2, NOCHE)
img(s, os.path.join(L, "cristocel-horizontal-blanco.png"), 0.9, 1.6, w=7.2)
text(s, 0.9, 3.55, 9, 0.8, "Manual de identidad de marca", size=36, color=BLANCO, font=TIT, bold=True)
text(s, 0.9, 4.35, 9, 0.6, "Lineamientos de uso del logotipo, color, tipografía y aplicaciones",
     size=16, color=BLANCO)
rect(s, 0.9, 5.15, 1.2, 0.06, DORADO)
text(s, 0.9, 6.62, 6, 0.4, "Versión 1.0 · 2026", size=12, color=BLANCO, font=TIT, bold=True)
text(s, 7.4, 6.62, 5.1, 0.4, "Desarrollado por métrica", size=12, color=BLANCO, align=PP_ALIGN.RIGHT)

# ---------------------------------------------------------------- 2. Índice
s = new_slide()
header(s, "Contenido", "Índice")
idx = [
    ("01", "Esencia de marca", "Concepto, valores y personalidad"),
    ("02", "El logotipo", "Anatomía, construcción, área de protección y tamaños"),
    ("03", "Versiones y usos", "Versiones, fondos permitidos y usos incorrectos"),
    ("04", "Color", "Paleta principal, secundaria y proporciones"),
    ("05", "Tipografía", "Familias tipográficas y jerarquías"),
    ("06", "Elementos gráficos", "Patrón, fotografía y tono de voz"),
    ("07", "Aplicaciones", "Papelería, punto de venta, producto, digital y más"),
]
for i, (n, t, d) in enumerate(idx):
    col, row = i % 2, i // 2
    x, y = 0.7 + col * 6.1, 2.05 + row * 1.15
    text(s, x, y, 1.0, 0.6, n, size=30, color=CIELO, font=TIT, bold=True)
    text(s, x + 1.05, y + 0.05, 4.8, 0.4, t, size=17, color=AZUL, font=TIT, bold=True)
    text(s, x + 1.05, y + 0.45, 4.8, 0.4, d, size=11, color=GRIS)

# ---------------------------------------------------------------- 3. Divisor
section_divider("01", "Esencia de marca", "Quiénes somos y qué comunicamos")

# ---------------------------------------------------------------- 4. Concepto
s = new_slide()
header(s, "Esencia de marca", "Concepto")
text(s, 0.7, 2.0, 6.3, 4.6, [
    [("Cristocel ", {"bold": True, "color": AZUL}),
     ("es una compañía de telefonía móvil que conecta a las personas con un propósito. "
      "Su identidad nace del respeto por sus valores y conserva al ", {}),
     ("León de Judá", {"bold": True, "color": AZUL}),
     (" como símbolo central, profundamente vinculado con la tradición cristiana.", {})],
    [("La reinterpretación gráfica simplifica la figura del león mediante trazos geométricos, "
      "suaves y minimalistas. La integración de la corona y la melena crea un símbolo limpio, "
      "equilibrado y contemporáneo, sin perder carácter ni personalidad.", {})],
    [("El resultado es una identidad moderna, sólida y versátil, preparada para el entorno "
      "digital y las telecomunicaciones.", {"color": CIELO, "bold": True})],
], size=14, space_after=14, spacing=1.3)
rect(s, 7.6, 1.6, 5.05, 5.0, PERLA)
img(s, os.path.join(L, "cristocel-isotipo-azul.png"), 8.6, 2.0, w=3.05)
text(s, 7.6, 5.4, 5.05, 0.4, "Conexión con propósito", size=18, color=AZUL, font=TIT, bold=True,
     align=PP_ALIGN.CENTER)
text(s, 7.6, 5.85, 5.05, 0.4, "Fe · Fortaleza · Cercanía", size=12, color=GRIS, align=PP_ALIGN.CENTER)

# ---------------------------------------------------------------- 5. Valores
s = new_slide()
header(s, "Esencia de marca", "Valores y personalidad")
vals = [
    ("Propósito", "Cada conexión tiene un sentido: acercar a las personas con lo que más importa."),
    ("Confianza", "Una marca firme y transparente, como el león que la representa."),
    ("Cercanía", "Hablamos claro, con calidez y en el idioma de nuestra comunidad."),
    ("Fortaleza", "Servicio sólido y constante que acompaña a nuestros clientes."),
]
for i, (t, d) in enumerate(vals):
    x = 0.7 + i * 3.05
    rect(s, x, 2.1, 2.8, 3.9, AZUL if i % 2 == 0 else PERLA)
    c = BLANCO if i % 2 == 0 else AZUL
    text(s, x + 0.3, 2.4, 2.3, 0.6, f"0{i+1}", size=28, color=DORADO, font=TIT, bold=True)
    text(s, x + 0.3, 3.3, 2.3, 0.5, t, size=20, color=c, font=TIT, bold=True)
    text(s, x + 0.3, 3.95, 2.25, 1.9, d, size=12, color=c if i % 2 == 0 else GRAFITO, spacing=1.3)

# ---------------------------------------------------------------- 6. Divisor
section_divider("02", "El logotipo", "Anatomía, construcción y reglas de reproducción")

# ---------------------------------------------------------------- 7. Anatomía
s = new_slide()
header(s, "El logotipo", "Anatomía del logotipo")
rect(s, 0.7, 1.85, 11.93, 3.3, PERLA)
img(s, os.path.join(L, "cristocel-horizontal-azul.png"), 1.6, 2.45, w=10.1)
labels = [
    (1.0, "Isotipo", "León de Judá con corona y melena en círculo."),
    (4.9, "Logotipo", "“CRISTO” en peso extra bold y “CEL” en peso ligero."),
    (8.8, "Descriptor", "“Conexión con propósito” en mayúsculas espaciadas."),
]
for x, t, d in labels:
    rect(s, x, 5.35, 0.08, 1.15, DORADO)
    text(s, x + 0.25, 5.35, 3.6, 0.4, t, size=16, color=AZUL, font=TIT, bold=True)
    text(s, x + 0.25, 5.75, 3.3, 0.8, d, size=11, color=GRIS)

# ---------------------------------------------------------------- 8. Construcción
s = new_slide()
header(s, "El logotipo", "Construcción del isotipo")
img(s, os.path.join(G, "reticula-isotipo.png"), 0.7, 1.8, h=4.85)
bullets(s, 6.1, 2.0, 6.5, 4.6, [
    "El isotipo se construye sobre una retícula modular de 12 × 12 unidades.",
    "La melena se resuelve como un círculo perfecto (rojo) con dos cortes en curva que generan movimiento.",
    "El rostro del león se centra en el eje vertical; la corona se alinea al mismo eje.",
    "La circunferencia interior (dorada) define el área del rostro y sus proporciones.",
    "La relación isotipo / logotipo es fija: la altura del isotipo equivale a la altura total del bloque tipográfico.",
    "Nunca redibujes el logotipo: utiliza siempre los archivos maestros proporcionados.",
], size=13)

# ---------------------------------------------------------------- 9. Área de protección
s = new_slide()
header(s, "El logotipo", "Área de protección")
img(s, os.path.join(G, "area-proteccion.png"), 0.7, 1.9, w=7.2)
text(s, 8.4, 2.0, 4.2, 4.6, [
    [("La unidad ", {}), ("X", {"bold": True, "color": ROJO}),
     (" equivale a la altura de la letra “C” de CRISTOCEL.", {})],
    [("Alrededor del logotipo debe respetarse un espacio libre mínimo de ", {}),
     ("1X por cada lado", {"bold": True, "color": AZUL}),
     (". Ningún texto, imagen o borde debe invadir esta zona.", {})],
    [("Para el isotipo aislado, el área de protección es de 0.25 veces su diámetro.", {})],
], size=14, spacing=1.3, space_after=14)

# ---------------------------------------------------------------- 10. Tamaños mínimos
s = new_slide()
header(s, "El logotipo", "Tamaños mínimos de reproducción")
cards = [
    ("Logotipo horizontal", os.path.join(L, "cristocel-horizontal-azul.png"), "Impreso: 30 mm de ancho", "Digital: 120 px de ancho", 4.2),
    ("Isotipo", os.path.join(L, "cristocel-isotipo-azul.png"), "Impreso: 8 mm de diámetro", "Digital: 24 px de diámetro", 1.3),
    ("Favicon / ícono app", os.path.join(L, "cristocel-isotipo-azul.png"), "Mínimo: 16 px", "Recomendado: 512 × 512 px", 0.8),
]
for i, (t, p, a, b, w) in enumerate(cards):
    x = 0.7 + i * 4.05
    rect(s, x, 1.9, 3.8, 3.0, PERLA)
    img(s, p, x + 0.3, 2.2, 3.2, 2.4)
    text(s, x, 5.1, 3.8, 0.4, t, size=16, color=AZUL, font=TIT, bold=True)
    text(s, x, 5.55, 3.8, 0.8, f"{a}\n{b}", size=12, color=GRAFITO, space_after=2)
text(s, 0.7, 6.35, 11.9, 0.4, "Por debajo de 30 mm / 120 px se recomienda usar el isotipo solo, ya que el descriptor pierde legibilidad.",
     size=11, color=GRIS)

# ---------------------------------------------------------------- 11. Divisor
section_divider("03", "Versiones y usos", "Cómo y dónde aplicar el logotipo")

# ---------------------------------------------------------------- 12. Versiones
s = new_slide()
header(s, "Versiones y usos", "Versiones del logotipo")
vers = [
    ("Principal horizontal", "cristocel-horizontal-azul.png", "Uso preferente en todas las piezas."),
    ("Isotipo", "cristocel-isotipo-azul.png", "Redes sociales, íconos, sellos y espacios reducidos."),
    ("Logotipo tipográfico", "cristocel-logotipo-azul.png", "Cuando el isotipo ya aparece en la pieza."),
]
for i, (t, f, d) in enumerate(vers):
    x = 0.7 + i * 4.05
    rect(s, x, 1.9, 3.8, 3.0, PERLA)
    img(s, os.path.join(L, f), x + 0.35, 2.25, 3.1, 2.3)
    text(s, x, 5.1, 3.8, 0.4, t, size=16, color=AZUL, font=TIT, bold=True)
    text(s, x, 5.55, 3.8, 0.8, d, size=12, color=GRAFITO)

# ---------------------------------------------------------------- 13. Versiones cromáticas
s = new_slide()
header(s, "Versiones y usos", "Versiones cromáticas")
crom = [
    ("Positivo", BLANCO, "cristocel-horizontal-azul.png", "Azul León sobre fondos claros.", True),
    ("Negativo", AZUL, "cristocel-horizontal-blanco.png", "Blanco sobre Azul León o Azul Noche.", False),
    ("Monocromático", BLANCO, "cristocel-horizontal-negro.png", "Una tinta: fax, sellos, grabados, prensa.", True),
]
for i, (t, bg, f, d, border) in enumerate(crom):
    x = 0.7 + i * 4.05
    rect(s, x, 1.9, 3.8, 3.0, bg, line=RGBColor(0xDD, 0xE1, 0xE7) if border else None)
    img(s, os.path.join(L, f), x + 0.3, 2.3, 3.2, 2.2)
    text(s, x, 5.1, 3.8, 0.4, t, size=16, color=AZUL, font=TIT, bold=True)
    text(s, x, 5.55, 3.8, 0.8, d, size=12, color=GRAFITO)

# ---------------------------------------------------------------- 14. Fondos permitidos
s = new_slide()
header(s, "Versiones y usos", "Usos correctos sobre fondos")
ok = [("correcto-blanco.png", "Blanco"), ("correcto-gris.png", "Gris Perla"), ("correcto-azul.png", "Azul León"),
      ("correcto-noche.png", "Azul Noche"), ("correcto-foto.png", "Fotografía con velo azul (60–70 %)")]
pos = [(0.7, 1.85), (4.75, 1.85), (8.8, 1.85), (0.7, 4.3), (4.75, 4.3)]
for (f, t), (x, y) in zip(ok, pos):
    img(s, os.path.join(G, f), x, y, w=3.0)
    text(s, x + 3.1 if False else x, y + 2.03, 3.8, 0.3, t, size=11, color=AZUL, font=TIT, bold=True)
bullets(s, 8.8, 4.3, 3.85, 2.4, [
    "Garantiza siempre un contraste suficiente.",
    "Sobre fotografía, usa el logo en blanco con un velo de Azul Noche.",
    "Prefiere zonas limpias de la imagen.",
], size=11)

# ---------------------------------------------------------------- 15. Usos incorrectos
s = new_slide()
header(s, "Versiones y usos", "Usos incorrectos")
bad = [("deformar", "No deformar ni estirar"), ("rotar", "No rotar ni inclinar"),
       ("color", "No cambiar los colores"), ("sombra", "No añadir sombras ni efectos"),
       ("reordenar", "No reacomodar los elementos"), ("fondo", "No usar fondos saturados"),
       ("contraste", "No usar con bajo contraste"), ("contorno", "No usar solo contornos"),
       ("opacidad", "No aplicar transparencias")]
for i, (f, t) in enumerate(bad):
    col, row = i % 5, i // 5
    x, y = 0.7 + col * 2.42, 1.85 + row * 2.45
    img(s, os.path.join(G, f"incorrecto-{f}.png"), x, y, w=2.25)
    text(s, x, y + 1.55, 2.25, 0.5, t, size=10, color=GRAFITO, font=TIT, bold=True)
rect(s, 0.7 + 4 * 2.42, 1.85 + 2.45, 2.25, 1.5, AZUL)
text(s, 0.7 + 4 * 2.42 + 0.15, 1.85 + 2.45 + 0.15, 1.95, 1.2,
     "Ante la duda, usa siempre los archivos maestros sin modificar.", size=11, color=BLANCO,
     font=TIT, bold=True, anchor=MSO_ANCHOR.MIDDLE)

# ---------------------------------------------------------------- 16. Dónde usar / dónde no
s = new_slide()
header(s, "Versiones y usos", "Dónde sí y dónde no usar la marca")
rect(s, 0.7, 1.85, 5.85, 4.75, PERLA)
rect(s, 0.7, 1.85, 5.85, 0.08, VERDE)
text(s, 1.0, 2.1, 5.3, 0.5, "✓  Dónde SÍ usar", size=18, color=VERDE, font=TIT, bold=True)
bullets(s, 1.0, 2.75, 5.3, 3.8, [
    "Puntos de venta, fachadas y señalética.",
    "Empaques de SIM, chips y kits de activación.",
    "App, sitio web, redes sociales y correo electrónico.",
    "Papelería corporativa, uniformes y gafetes.",
    "Publicidad exterior, vehículos y artículos promocionales.",
    "Eventos y comunidades aliadas, con autorización.",
], size=13, mcolor=VERDE)
rect(s, 6.8, 1.85, 5.85, 4.75, PERLA)
rect(s, 6.8, 1.85, 5.85, 0.08, ROJO)
text(s, 7.1, 2.1, 5.3, 0.5, "✕  Dónde NO usar", size=18, color=ROJO, font=TIT, bold=True)
bullets(s, 7.1, 2.75, 5.3, 3.8, [
    "Contenidos políticos, polémicos u ofensivos.",
    "Productos o servicios de terceros sin un acuerdo de co-branding.",
    "Junto a mensajes contrarios a los valores de la marca.",
    "Materiales con calidad de impresión deficiente o pixelados.",
    "Como parte de otro logotipo o en patrones no autorizados.",
    "Mercancía no oficial ni con fines de lucro ajenos a Cristocel.",
], size=13, mcolor=ROJO)

# ---------------------------------------------------------------- 17. Divisor
section_divider("04", "Color", "La paleta que da vida a la marca")

# ---------------------------------------------------------------- 18. Paleta principal
s = new_slide()
header(s, "Color", "Paleta principal")
prim = [
    ("Azul León", AZUL, "#1C4678", "RGB 28 · 70 · 120", "CMYK 100 · 75 · 20 · 15", "Pantone 7687 C (aprox.)", BLANCO),
    ("Blanco", BLANCO, "#FFFFFF", "RGB 255 · 255 · 255", "CMYK 0 · 0 · 0 · 0", "—", AZUL),
]
for i, (n, c, hx, rgb, cmyk, pms, tc) in enumerate(prim):
    x = 0.7 + i * 6.05
    rect(s, x, 1.85, 5.8, 3.4, c, line=RGBColor(0xDD, 0xE1, 0xE7) if c == BLANCO else None)
    text(s, x + 0.4, 2.2, 5, 0.6, n, size=28, color=tc, font=TIT, bold=True)
    text(s, x + 0.4, 4.4, 5, 0.6, hx, size=22, color=tc, font=TIT, bold=True)
    text(s, x, 5.45, 5.8, 1.2, f"{rgb}\n{cmyk}\n{pms}", size=12, color=GRAFITO, space_after=3)
text(s, 0.7, 6.4, 11.9, 0.3, "El Azul León es el color institucional: transmite confianza, estabilidad y tecnología.",
     size=11, color=GRIS)

# ---------------------------------------------------------------- 19. Paleta secundaria
s = new_slide()
header(s, "Color", "Paleta secundaria y de acento")
sec = [
    ("Azul Noche", NOCHE, "#142E58", "RGB 20 · 46 · 88", "CMYK 100 · 85 · 30 · 35", "Fondos y velos sobre foto", BLANCO),
    ("Azul Cielo", CIELO, "#418FDE", "RGB 65 · 143 · 222", "CMYK 70 · 30 · 0 · 0", "Acentos digitales, íconos", BLANCO),
    ("Dorado Corona", DORADO, "#C9A24B", "RGB 201 · 162 · 75", "CMYK 20 · 35 · 80 · 5", "Detalles premium (máx. 5 %)", BLANCO),
    ("Gris Perla", PERLA, "#F2F4F7", "RGB 242 · 244 · 247", "CMYK 4 · 2 · 1 · 0", "Fondos neutros", AZUL),
    ("Grafito", GRAFITO, "#2B2F36", "RGB 43 · 47 · 54", "CMYK 70 · 60 · 50 · 60", "Textos largos", BLANCO),
]
for i, (n, c, hx, rgb, cmyk, use, tc) in enumerate(sec):
    x = 0.7 + i * 2.42
    rect(s, x, 1.85, 2.25, 2.6, c)
    text(s, x + 0.2, 2.05, 1.9, 0.8, n, size=15, color=tc, font=TIT, bold=True)
    text(s, x + 0.2, 3.9, 1.9, 0.4, hx, size=14, color=tc, font=TIT, bold=True)
    text(s, x, 4.6, 2.25, 1.0, f"{rgb}\n{cmyk}", size=9, color=GRAFITO, space_after=2)
    text(s, x, 5.15, 2.25, 0.6, use, size=10, color=AZUL, font=TIT, bold=True)
# proportion bar
text(s, 0.7, 5.75, 6, 0.3, "Proporción de uso recomendada", size=11, color=AZUL, font=TIT, bold=True)
x0 = 0.7
for frac, c, lab in [(0.5, AZUL, "50 %"), (0.3, BLANCO, "30 %"), (0.1, NOCHE, "10 %"), (0.05, CIELO, "5 %"), (0.05, DORADO, "5 %")]:
    w = 11.93 * frac
    rect(s, x0, 6.1, w, 0.45, c, line=RGBColor(0xDD, 0xE1, 0xE7) if c == BLANCO else None)
    text(s, x0, 6.18, w, 0.3, lab, size=9, color=AZUL if c == BLANCO else BLANCO, font=TIT, bold=True,
         align=PP_ALIGN.CENTER)
    x0 += w

# ---------------------------------------------------------------- 20. Divisor
section_divider("05", "Tipografía", "La voz escrita de Cristocel")

# ---------------------------------------------------------------- 21. Tipografía primaria
s = new_slide()
header(s, "Tipografía", "Tipografía principal · Montserrat")
text(s, 0.7, 1.9, 6, 2.2, "Aa", size=150, color=AZUL, font=TIT, bold=True)
text(s, 0.7, 4.6, 6, 1.6,
     "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ\nabcdefghijklmnñopqrstuvwxyz\n0123456789 ¡!¿?@#$%&",
     size=14, color=GRAFITO, font=TIT, space_after=4)
text(s, 7.0, 1.95, 5.6, 0.4, "Uso: titulares, cifras, botones y llamados a la acción.", size=12, color=GRIS)
weights = [("Montserrat ExtraBold", True, 24), ("Montserrat Bold", True, 20), ("Montserrat SemiBold", True, 17),
           ("Montserrat Regular", False, 17), ("Montserrat Light", False, 17)]
y = 2.55
for n, b, sz in weights:
    text(s, 7.0, y, 5.6, 0.5, n, size=sz, color=AZUL, font=TIT, bold=b)
    y += 0.62
text(s, 7.0, 5.8, 5.6, 0.8,
     "Elegida por su construcción geométrica, afín al logotipo. Disponible gratis en Google Fonts y Canva.",
     size=11, color=GRIS)

# ---------------------------------------------------------------- 22. Tipografía secundaria + jerarquía
s = new_slide()
header(s, "Tipografía", "Tipografía secundaria · Poppins y jerarquías")
text(s, 0.7, 1.9, 5, 2.0, "Aa", size=130, color=CIELO, font=TXT, bold=False)
text(s, 0.7, 4.3, 5.2, 1.6,
     "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ\nabcdefghijklmnñopqrstuvwxyz\n0123456789",
     size=13, color=GRAFITO, font=TXT, space_after=4)
text(s, 0.7, 5.75, 5.2, 0.8, "Uso: textos de lectura, párrafos, subtítulos y contenido digital.",
     size=11, color=GRIS)
rect(s, 6.4, 1.85, 6.25, 4.75, PERLA)
hier = [
    ("H1 · Montserrat ExtraBold · 40 pt", "Conexión con propósito", 30, TIT, True, AZUL),
    ("H2 · Montserrat Bold · 24 pt", "Planes que van contigo", 20, TIT, True, AZUL),
    ("Subtítulo · Poppins Medium · 16 pt", "Conserva tu número al cambiarte", 14, TXT, True, CIELO),
    ("Párrafo · Poppins Regular · 11–12 pt",
     "Disfruta llamadas, mensajes y datos con la red que comparte tus valores.", 12, TXT, False, GRAFITO),
]
y = 2.1
for lab, sample, sz, f, b, c in hier:
    text(s, 6.75, y, 5.6, 0.3, lab, size=9, color=GRIS, font=TIT, bold=True)
    text(s, 6.75, y + 0.28, 5.6, 0.8, sample, size=sz, color=c, font=f, bold=b)
    y += 1.1

# ---------------------------------------------------------------- 23. Divisor
section_divider("06", "Elementos gráficos", "Recursos que complementan la identidad")

# ---------------------------------------------------------------- 24. Patrón y recursos
s = new_slide()
header(s, "Elementos gráficos", "Patrón de marca y recursos")
img_cover(s, os.path.join(G, "patron-isotipo.png"), 0.7, 1.85, 6.4, 3.6)
text(s, 0.7, 5.6, 6.4, 1.0,
     "Patrón de isotipos al 12 % de opacidad sobre Azul León. Úsalo en fondos de portada, empaques y redes; nunca detrás del logotipo principal a tamaño reducido.",
     size=11, color=GRAFITO)
text(s, 7.6, 1.9, 5, 0.4, "Recursos complementarios", size=16, color=AZUL, font=TIT, bold=True)
# swoosh sample
sw = rect(s, 7.6, 2.5, 5.05, 1.3, AZUL)
arc = s.shapes.add_shape(MSO_SHAPE.ROUND_2_DIAG_RECTANGLE, Inches(7.6), Inches(3.35), Inches(5.05), Inches(0.45))
arc.fill.solid(); arc.fill.fore_color.rgb = CIELO; arc.line.fill.background()
text(s, 7.85, 2.7, 4.5, 0.5, "Curva de conexión", size=14, color=BLANCO, font=TIT, bold=True)
bullets(s, 7.6, 4.1, 5.05, 2.6, [
    "Curva de conexión: banda curva inspirada en la melena; úsala en bordes inferiores de piezas.",
    "Líneas finas en Dorado Corona para separar contenidos premium.",
    "Íconos de línea redondeada, trazo de 2 px, en Azul León o Azul Cielo.",
    "Esquinas redondeadas (radio 12–16 px) en tarjetas y botones digitales.",
], size=11)

# ---------------------------------------------------------------- 25. Fotografía
s = new_slide()
header(s, "Elementos gráficos", "Estilo fotográfico")
img_cover(s, os.path.join(G, "foto-referencia.jpg"), 0.7, 1.85, 4.0, 4.8)
img_cover(s, os.path.join(M, "espectacular.png"), 4.9, 1.85, 3.6, 2.3)
img_cover(s, os.path.join(M, "uniforme.png"), 4.9, 4.35, 3.6, 2.3)
text(s, 8.9, 1.9, 3.8, 0.4, "Lineamientos", size=16, color=AZUL, font=TIT, bold=True)
bullets(s, 8.9, 2.45, 3.75, 4.2, [
    "Personas reales en situaciones cotidianas, conectadas y sonrientes.",
    "Escenarios mexicanos: calles, comunidades, familias, iglesia y trabajo.",
    "Luz natural y cálida; tonos limpios con predominio de azules.",
    "Velo de Azul Noche (degradado) para colocar textos en blanco.",
    "Evita fotos de stock rígidas, saturadas o con poses forzadas.",
], size=11)

# ---------------------------------------------------------------- 26. Tono de voz
s = new_slide()
header(s, "Elementos gráficos", "Tono de voz")
tone = [
    ("Cercano", "Hablamos de tú, con calidez y respeto.", "“Una conexión que va contigo.”"),
    ("Claro", "Frases cortas y beneficios concretos, sin tecnicismos.", "“Conserva tu número al cambiarte.”"),
    ("Esperanzador", "Inspiramos con propósito, sin imponer.", "“Conectados para lo que importa.”"),
]
for i, (t, d, e) in enumerate(tone):
    x = 0.7 + i * 4.05
    rect(s, x, 1.9, 3.8, 4.6, PERLA)
    rect(s, x, 1.9, 3.8, 0.08, DORADO)
    text(s, x + 0.3, 2.2, 3.2, 0.5, t, size=22, color=AZUL, font=TIT, bold=True)
    text(s, x + 0.3, 2.9, 3.2, 1.2, d, size=12, color=GRAFITO, spacing=1.3)
    text(s, x + 0.3, 4.6, 3.2, 1.2, e, size=15, color=CIELO, font=TIT, bold=True)

# ---------------------------------------------------------------- 27. Divisor
section_divider("07", "Aplicaciones", "La marca en el mundo real")

# ---------------------------------------------------------------- Aplicaciones (full-bleed)
apps = [
    ("papeleria.png", "Papelería corporativa", "Tarjetas de presentación, hoja membretada y sobres. Tarjeta: 9 × 5 cm, frente en Azul León con logo en negativo."),
    ("fachada.png", "Punto de venta · Fachada", "Letrero luminoso con logo en negativo sobre Azul León. Fachada en Azul León y blanco."),
    ("sim-empaque.png", "Producto · Kit SIM", "Empaque blíster blanco con curva de conexión azul y logo principal en positivo."),
    ("app.png", "Digital · App móvil", "Isotipo como ícono de app. Interfaz en blanco con Azul León y acentos Azul Cielo."),
    ("uniforme.png", "Uniformes y gafetes", "Polo Azul Noche con logo bordado en blanco del lado izquierdo del pecho (8–9 cm)."),
    ("espectacular.png", "Publicidad exterior", "Fotografía protagonista, titular en Montserrat y logo en negativo en la esquina inferior derecha."),
    ("merch.png", "Artículos promocionales", "Taza, tote bag y gorra. Logo en positivo sobre blanco y en negativo sobre azul."),
    ("vehiculo.png", "Flotilla vehicular", "Rotulación lateral con curva de conexión en Azul León y logo en negativo."),
]
for f, t, d in apps:
    s = new_slide(AZUL)
    img_cover(s, os.path.join(M, f), 0, 0, SW, SH)
    band = rect(s, 0, 5.75, SW, 1.75, NOCHE)
    band.fill.fore_color.brightness = 0
    text(s, 0.7, 5.95, 0.2, 0.3, "", size=8)
    text(s, 0.7, 5.95, 6, 0.3, "APLICACIONES", size=10, color=DORADO, font=TIT, bold=True)
    text(s, 0.7, 6.25, 6, 0.6, t, size=24, color=BLANCO, font=TIT, bold=True)
    text(s, 6.9, 6.0, 5.75, 1.0, d, size=12, color=BLANCO, anchor=MSO_ANCHOR.MIDDLE)
    text(s, 11.6, 7.05, 1.0, 0.3, f"{page_no[0]:02d}", size=9, color=BLANCO, align=PP_ALIGN.RIGHT, font=TIT, bold=True)

# ---------------------------------------------------------------- Campaña / redes
s = new_slide()
header(s, "Aplicaciones", "Campaña digital y redes sociales")
img(s, os.path.join(BASE, "referencias", "campana.webp.png"), 0.7, 1.85, 11.93, 4.75)

# ---------------------------------------------------------------- Cierre
s = new_slide(AZUL)
img_cover(s, os.path.join(G, "patron-isotipo.png"), 0, 0, SW, SH)
img(s, os.path.join(L, "cristocel-isotipo-blanco.png"), 5.67, 1.4, w=2.0)
text(s, 0, 3.75, SW, 0.8, "Gracias", size=44, color=BLANCO, font=TIT, bold=True, align=PP_ALIGN.CENTER)
text(s, 0, 4.6, SW, 0.6, "Cristocel · Conexión con propósito", size=16, color=BLANCO, align=PP_ALIGN.CENTER)
text(s, 0, 5.4, SW, 0.6,
     "Para dudas sobre el uso de la marca o solicitar archivos maestros, contacta al equipo de marca.",
     size=12, color=BLANCO, align=PP_ALIGN.CENTER)

out = os.path.join(BASE, "Cristocel_Manual_de_Identidad.pptx")
prs.save(out)
print("saved", out, "slides:", len(prs.slides))
