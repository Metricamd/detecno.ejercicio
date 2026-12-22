# estilo.md — guía de edición: vlog a cámara (basada en `ref/referencia.mp4`)

> La guía anterior, de reels de motion graphics de marca (Fispal, Venvers, etc.), está en `estilo-fispal.md`. Los comentarios `estilo.md §…` de `src/fispal`, `src/cuenta` y `src/conciliacion` se refieren a esa guía.

Referencia: 576×1024 (9:16), 30 fps, 73,4 s (69,3 s de contenido + 4,1 s de cierre de TikTok, que **no** forma parte del estilo).
Formato: vlog hablado a cámara, con una creadora sentada en el suelo y plano fijo. La integración patrocinada empieza en el segundo 49.
Valores en px convertidos a lienzo **1080×1920** (factor ×1,875). `[SUPOSICION]` = no medible con certeza en los fotogramas o el audio.

## 1. Ritmo de cortes
- Se han medido 29 cortes en 69,3 s: uno cada **2,3 s** de media (mediana 2,27 s; mín. ≈ 0,4 s; máx. 6,3 s).
  Tiempos (s): 3,23 · 4,57 · 5,30 · 6,37 · 8,20 · 9,53 · 12,10 · 13,53 · 16,37 · 17,97 · 22,23 · 22,63 · 24,53 · 26,30 · 28,90 · 33,07 · 36,10 · 38,87 · 41,20 · 43,67 · 48,23 · 49,07 · 51,03 · 53,50 · 56,13 · 58,03 · 60,23 · 63,03.
- La mayoría son **jump cuts** dentro del mismo A-roll, para quitar silencios y tomas falsas. Cada corte cambia de encuadre (ver §6).
- **Silencios eliminados:** entre palabras, el hueco mediano es de **0 ms** y el máximo de **320 ms**. Solo 6 huecos superan los 200 ms, y todos caen en un punto o una coma.
  - **Regla:** se corta todo silencio de más de **0,3 s** y se dejan **≤ 0,08 s de aire** a cada lado del corte.
- Velocidad de habla resultante: **218 palabras/min**.
- Estructura:
  - Gancho con pregunta (0–5,3 s).
  - Presentación y título de la serie (5,3–8,2 s).
  - Desarrollo en pasos (8,2–49 s).
  - Integración de producto (49–63 s).
  - Cierre reflexivo (63–69,3 s).

## 2. Subtítulos (cuerpo del vídeo, de 8,2 s al final)
- Fuente: sans geométrica redondeada en negrita, con la "a" de un piso y la "t" corta. [SUPOSICION] Parecida a **Poppins SemiBold 600**, que es la que se usa en Remotion.
- Tamaño: **44 px** (altura de mayúscula ≈ 32 px), en minúsculas y con las tildes que da Whisper. Sin punto final.
- Color: **blanco #FFFFFF**, con una sombra de contorno suave `0 0 6px rgba(0,0,0,.45)`.
  - [SUPOSICION] La sombra tiene un ligero tono rosado (#E8A0BC) en algunos fotogramas.
- Posición: centrado en horizontal, con la **primera línea a y ≈ 1190 px (62 % de la altura)**, a la altura de las manos y la cintura. Así no tapa la cara ni el logo inferior.
  - La misma posición se mantiene sobre el b-roll.
- Ancho máximo: **640 px** (≈ 60 %), con **2 líneas como máximo** e interlineado de 1,05.
- Palabras por bloque: **3–8** (media ≈ 5). El bloque se reinicia al final de cada frase o cuando llena 2 líneas.
- Animación: las palabras se **acumulan una a una, sincronizadas con la voz**. Cada palabra aparece de golpe (corte, en 1 fotograma) cuando empieza a decirse.
  - No hay karaoke de color, rebote ni salida animada: el bloque desaparece cuando empieza el siguiente.
- Palabra destacada: en los subtítulos pequeños **no** hay ninguna. El énfasis se hace con los textos grandes de §3.

## 3. Textos en pantalla (aparte de los subtítulos)
1. **Gancho cinético (0–5,3 s):** sustituye a los subtítulos.
   - Fuente: sans grotesca neutra **Helvetica Neue Medium 500**. [SUPOSICION] Se usa Inter 500 como equivalente.
   - Tamaño y estilo: **115 px**, interletrado **−6 %** e interlineado de 0,85, en blanco con sombra `0 4px 16px rgba(0,0,0,.25)`.
   - Las palabras aparecen **una a una, al decirse**, en una composición **escalonada en diagonal**: cada palabra nueva se desplaza unos 60–120 px a la derecha y unos 40 px hacia abajo respecto a la anterior, con 2–3 palabras por "escalón".
   - Ocupa el tercio superior (y 200–500 px) y luego la franja central (y 750–900 px). Al acabar cada frase se vacía y empieza de nuevo.
2. **Nombre con sticker (5,3 s):** "soy c[cara]mila". El recorte de la cara sustituye a la letra "a" y tiene el mismo alto que la palabra, a **150 px**.
3. **Tarjeta de título de la serie (6,4–8,2 s, 1,8 s):**
   - Tarjeta **rosa #F7C6D9** que cubre el 85 % del ancho y va de y 170 a 1220 px.
   - Título en sans **condensada extra-negrita** (≈ Anton / Bebas). [SUPOSICION] Va en rosa fuerte **#FF5FA8** con contorno blanco de 3 px, en 2 líneas de **105 px**.
   - Etiqueta "The series" de 28 px en rojo #F0443A, arriba a la derecha.
   - Estrellas de contorno rosa repartidas al azar.
   - Recorte de la cara en el centro, con **3 expresiones distintas que cambian cada ~0,5 s** (stop-motion).
4. **Palabra clave gigante (16,4–17,9 s):** se usa en la frase-tesis ("ESCUCHAR MI / IDEA").
   - Fuente: **condensada tipo Impact con textura desgastada (grunge)**, en blanco y MAYÚSCULAS.
   - Línea 1: **125 px** a y ≈ 230 px.
   - Palabra clave: **360 px** a y ≈ 1060 px, sobre el cuerpo.
   - Dura **1,5 s**, aparece de golpe y oculta los subtítulos mientras está en pantalla.
   - Frecuencia: **una vez por vídeo**, en la idea principal.
5. **Collage de referencias (3,0–5,0 s):** 4–6 miniaturas (capturas o fotos) aparecen alrededor de la persona, una cada **~0,3 s**, con un corte seco.
   - Miden **220–300 px** de ancho y se colocan en los bordes izquierdo y derecho, sin tapar la cara.
   - [SUPOSICION] Cada una aparece con un pop de escala de 0,8 a 1 en 3 fotogramas.
6. **Rótulo de producto (53,5–56,1 s):** texto sobre el b-roll del producto, en **Poppins SemiBold de 86 px**, blanco y centrado a y ≈ 1000 px.
   - Muestra 2 rótulos seguidos de ~1,3 s cada uno: el nombre de la marca y el nombre del modelo, en MAYÚSCULAS.

## 4. B-roll
- Supone el **17 % del tiempo** (≈ 11,8 s de 69,3 s), en 5 clips de **0,4–4,3 s**.
- Es metraje propio que **ilustra literalmente lo que se dice** ("escribo los temas" → manos escribiendo; "me desconecto, pongo mis canciones" → ponerse los auriculares; "paleta de colores en Pinterest" → cenital con la tableta y las impresiones; "audífonos QCY" → primer plano del producto).
- Ángulos: por encima del hombro, cenital (top-down), perfil y primer plano de manos y producto con fondo desenfocado.
- Entra en el primer fotograma de la palabra que ilustra y sale al terminar la frase.
- Dura lo mismo que la frase: unos 2–4 s.

## 5. Transiciones
- **100 % cortes secos.** No hay fundidos, barridos, desenfoques ni whooshes visuales.
- Los textos y stickers también entran y salen con un corte seco o con un pop de 2–3 fotogramas.

## 6. Zooms
- Encuadre base: plano general, con la persona sentada de cuerpo entero (escala **1,00**).
- **Punch-in** en jump cuts alternos: escala **1,15–1,25**, centrada en la cara (por ejemplo, 8,0 s a 1,0 frente a 9,5 s a ≈ 1,2). El cambio es un **corte seco, sin rampa**.
- Patrón: se alternan el plano normal y el punch-in en cada corte. Nunca hay dos segmentos seguidos con la misma escala.
- No hay zooms animados dentro de un segmento. El plano es estático, con trípode.

## 7. Color
- Aspecto natural, luminoso y cálido: paredes blancas, suelo amarillo y acentos naranja y rosa del decorado.
- No se ve una LUT con estilo. [SUPOSICION] El ajuste es exposición +0,2 EV, saturación +5 % y temperatura ligeramente cálida.
- Los gráficos toman la paleta del decorado: rosa **#F7C6D9 / #FF5FA8**, rojo **#F0443A** y blanco.

## 8. Sonido
- Sonoridad integrada medida: **−23,5 LUFS**, con LRA de 3,7 LU (voz muy comprimida). [SUPOSICION] La plataforma normalizó el archivo descargado. Para publicar, el objetivo es **−14 LUFS**.
- **Hay una cama musical continua** bajo la voz: en los huecos entre palabras el nivel no baja de **−25 / −27 dB**, y el espectrograma muestra tonos sostenidos.
  - [SUPOSICION] Es lo-fi/pop suave a unos −20 dB por debajo de la voz (música al **≈ 0,10**).
- **Efectos de sonido:**
  - Ráfaga de banda ancha (jingle o stinger) en la tarjeta de título (6,3–7,9 s).
  - Transitorios cortos en 1,9 s y 4,6 s, coincidiendo con el collage y el sticker. [SUPOSICION] Son *pops*.
- No hay silencios: los cortes en mitad de una palabra no dejan huecos.

## 9. Cierre
- Termina con una frase reflexiva a cámara, en plano normal y sin CTA en pantalla.
- La tarjeta final de TikTok (69,4–73,4 s) la añade la plataforma y no se replica.

---
## Correcciones del usuario (se añaden aquí y tienen prioridad sobre lo anterior)
> Pedidas por el usuario el 2026-12-08 sobre el borrador 1 del vídeo de El Abuelo Feliz (`entregas/abuelo-feliz-borrador-1.mp4`). El resultado está en `entregas/abuelo-feliz-borrador-2.mp4`.
- **Sin tarjeta de título con la cara** (2026-12-08). Esta corrección sustituye a §3.3: no se usa la tarjeta rosa con el recorte de la cara en stop-motion. Ese tramo lo cubre el gancho cinético (§3.1), que sigue hasta terminar la frase de presentación.
- **Quitar frases repetidas** (2026-12-08). Además de silencios y muletillas, se corta toda coletilla que se repite en la misma frase o en la siguiente (por ejemplo, un "o cosas así" dicho dos veces): se deja solo la segunda.
- **Stickers de marca "de ayuda"** (2026-12-08):
  - **Yolito**, la mascota de Yolapp (`public/abuelo/yolito.png`), sale 2–3 veces por vídeo con 2,5–3,5 s en pantalla: en la presentación y en los momentos de "entregar" o "ayudar".
  - **Likes**: burbuja circular con el degradado azul→morado del logo y un pulgar blanco, de 190 px. Se usan cuando se habla de un logro o de agradecimiento.
  - **Corazones**: con el degradado rosa→rojo del logo y contorno blanco de 7 px, de 170 px. Van sueltos o en una ráfaga de 6–9 corazones que suben en 1,8 s, en las frases emotivas ("a las manos de quien lo necesita", "agradecidos").
  - Animación: pop con spring de rebote (damping 9, stiffness 180), flotación de ±8 px y giro de ±4°, y salida de 5 fotogramas. Cada sticker suena con un pop y cada ráfaga con un ding suave.
  - Nunca tapan caras ni la franja de subtítulos (y 1168–1260).
- **Logo de Yolapp** (2026-12-08):
  - Logo a color (`public/abuelo/yolapp_logo.png`) en una pastilla blanca arriba a la izquierda, de 190 px de ancho, desde que termina el gancho hasta el final.
  - **Cierre de 2 s**: degradado rosa #FF0A6C → morado #7A16E0 → azul #1A7FE8, logo en blanco de 760 px y Yolito debajo, con un whoosh.
  - Colores de la marca para los gráficos: azul #1A7FE8, morado #7A16E0, rosa #FF0A6C y rojo #FF4A3A. Sustituyen a la paleta rosa de §7 en los vídeos de Yolapp.

### Reels de entrevistas para redes (estilo TikTok), pedidos por el usuario el 2026-12-15
> Para estos reels, el usuario pide un estilo distinto al vlog de la referencia: emojis, close-ups a la cara, subtítulos grandes, mucho dinamismo y el logo de Yolapp (`src/alvaro/`, `src/alvaro2/`).
- **Que se entienda todo lo que dice el entrevistado.** La voz se realza (paso alto a 80 Hz, reducción de ruido, compresor, dynaudnorm) y la música va al 0,06 mientras se habla.
- **Subtítulos TikTok.** Poppins 800 de 92 px en MAYÚSCULAS, blancos con contorno negro de 12 px y la palabra que se está diciendo en amarillo #FFD21F con pop. Páginas de 1–3 palabras, a y ≈ 1330.
- **Emojis** de 160–190 px que aparecen con su palabra, con pop y sonido, en la franja superior (y ≈ 330) y siempre a los lados de las caras.
- **Close-ups a la cara de quien habla** con seguimiento automático (YuNet). En cada corte hay un golpe de zoom, y otro en las palabras clave.
- **Entrevistador o entrevistadora sin cuerpo** (corrección del 2026-12-15). Solo se le ve la cara. Como el material de móvil es vertical y de baja resolución, su cara va en una **burbuja circular** de 580 px (cara = 50 % del círculo, aro con el degradado de Yolapp) sobre el entrevistado escuchando. Aprobado por el usuario el 2026-12-15 ("excelente").
- Gancho arriba en los 2–3 primeros segundos, rótulos-pastilla que suman información (📍 calle, pregunta al público), logo de Yolapp fijo, barra de progreso y cierre de 2,6 s con logo, Yolito y «Gracias, …».
- **Intervenciones cortas del entrevistador** (< 1,4 s: «¡Órale!», «¿En el 64?»): no se abre la burbuja. Se queda el plano del entrevistado y solo se oye la voz, para que la burbuja no parpadee ni tape el gancho o los rótulos (reel 3 de don Álvaro, 2026-12-15).
- **Selección de contenido para marca:** se dejan fuera las quejas sobre la residencia (robos, violencia, autoridades) y todo lo que pueda exponer al entrevistado o perjudicar a terceros. Se prioriza lo positivo y lo que conecta con Yolapp (ayudar, la app).
- **Frases completas, sin ideas entrecortadas** (corrección del usuario, 2026-12-15, reel 3 de don Álvaro). En entrevistas **no** se aplica el corte de silencios > 0,3 s de §1: solo se quitan pausas de **más de 0,7 s**, dejando **0,25 s** de aire y fundidos de audio de 30 ms. Cada tramo elegido es una idea entera (pregunta + respuesta completa + remate), aunque el reel dure más (≈ 80 s). Aprobado por el usuario el 2026-12-15 («Dejar así»): mejor 80 s con ideas completas que 60 s entrecortados. Las intervenciones cortas sin burbuja pasan a ser las de menos de **1,5 s**.

### Sketches y diálogos (reel «Modo Yoler», 2026-12-22)
- **Sin cortes abruptos** (corrección del usuario: «se ve cortado, muy abrupto»). Nunca se corta justo donde Whisper marca el fin de la palabra: cada frase se alarga **0,25 s** al final y **0,10 s** al principio. Si en el original dos frases iban a menos de **0,6 s**, se dejan unidas tal cual; si había más hueco, se deja un respiro de **~0,35 s**. Fundidos de 60–80 ms solo donde hay corte real.
- **Música dinámica:** pop alegre de 124 BPM al **0,24** bajo la voz y al 0,5 en el cierre.
- **Efectos de sonido por evento:** boom en reacciones o memes (con golpe de zoom y temblor), ka-ching en dinero o comisiones, subidón + destello antes y al revelar un gráfico clave, notificación en mensajes de chat, deslizamiento en cada cambio de quien habla, ding en cada paso marcado y pop en emojis.
- **Mockups:** aparecen justo cuando se menciona lo que muestran; mientras están en pantalla, la cámara abre el plano y los subtítulos bajan a y ≈ 1690. En capturas reales de la app no se muestran causas ni caras de terceros.

### Versión para reel de Instagram (pedido del usuario, 2026-12-22)
- **Velocidad 1.2×** con `atempo` (misma voz, más rápida) y `setpts` en el vídeo.
- **Sin silencios:** pausas de más de 0,35 s → ~0,2 s. Los cortes de frase se hacen en el silencio real entre palabras (se mira la energía del audio), nunca en el tiempo de fin de palabra de Whisper.
- **Mensaje de reel:** solo frases completas en orden (qué vimos → qué necesitan → qué haremos en Yolapp → cómo ayudar). Se pueden unir dos frases suyas que digan lo mismo si la unión suena natural (p. ej., «vamos a crear una causa en Yolapp a nombre de los abuelitos» + «para hacerles una tipo posada»). Duración ≈ 75–80 s.
- **Solo una persona en pantalla:** encuadre cerrado (1,6–1,85×) siguiendo su cara; el seguimiento descarta caras del lado del acompañante.
- **Sin repeticiones ni ruidos:** se quitan las frases dichas dos veces (se queda la buena) y los ruidos como sorbidos o carraspeos (pedido del usuario en el reel «Yolapp sí cumple»).
