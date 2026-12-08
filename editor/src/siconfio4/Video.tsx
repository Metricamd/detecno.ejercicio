// SíConf.io #4 — "¿Tienes un ERP o eres integrador de sistemas?" (connect to
// the SíConf.io API, technical docs at doc.siconf.io, see when someone is marked
// no localizado / presunto / definitivo / desvirtuado). Same approved system and
// SíConf.io identity as #3 (src/siconfio3): logo blue #3372B1 + black on light
// stages, "Sí" circle reveals, Montserrat, subtitles at y = 1350 with faces and
// graphics above y ≈ 1170. New Magnific assets in public/siconfio4 (docs,
// integración, two photos) next to the #3 library in public/siconfio3.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";

export const SICONFIO4_DURATION = 1110; // 37 s at 30 fps (33 s of voice + end card)
const VOICE_END = 32.96;

// SíConf.io palette (sampled from the official logo) + functional status colours
const BLUE = "#3372B1"; // azul del círculo "Sí" y del punto
const SKY = "#8EC0F0"; // azul claro: palabras clave sobre negro
const ICE = "#F2F6FB"; // fondo claro
const MIST = "#DCE7F3"; // bordes
const INK = "#1E1E1E"; // negro del wordmark
const GREY = "#5A6472";
const OK = "#1FA971"; // confiable
const WARN = "#F0A23B"; // presunto
const BAD = "#E5484D"; // definitivo / en lista
const FONT = "Montserrat";

const fontsLoaded = Promise.all(["500", "600", "700", "800"].map((w) => loadFont({ family: FONT, url: staticFile(`fonts/montserrat-latin-${w}-normal.woff2`), weight: w })));

const t = (sec: number) => Math.round(sec * 30);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const bounce = (f: number, at: number) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: 11, stiffness: 160 } }));
const soft = (f: number, at: number, dur = 12) => interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

/* ================= virtual camera ================= */
const FACE = { x: 456, y: 877 };
type Shot = { at: number; s0: number; s1: number; y?: number; ease?: "in" | "out" | "inout" };
const SHOTS: Shot[] = [
  { at: 0, s0: 1.6, s1: 1.72, y: 830 }, // close-up push on the question
  { at: 1.857, s0: 1.3, s1: 1.3 }, // (under P1)
  { at: 3.567, s0: 1.26, s1: 1.36, y: 830 }, // medium: "quieres garantizar"
  { at: 6.687, s0: 1.2, s1: 1.2 }, // (under G1)
  { at: 8.471, s0: 1.5, s1: 1.08, y: 840, ease: "inout" }, // dolly out: "conectarte a nuestra API"
  { at: 11.3, s0: 1.2, s1: 1.2 }, // (under G2)
  { at: 15.459, s0: 1.5, s1: 1.6, y: 840 }, // close: "documentación técnica"
  { at: 17.4, s0: 1.2, s1: 1.2 }, // (under G3 / P2)
  { at: 22.183, s0: 1.28, s1: 1.36, y: 860 }, // medium: "podrás ver"
  { at: 24.125, s0: 1.2, s1: 1.2 }, // (under G4)
  { at: 29.103, s0: 1.4, s1: 1.68, y: 800, ease: "in" }, // push in: "certeza a tus clientes"
  { at: 31.499, s0: 1.2, s1: 1.2 }, // (under the end card)
];

const camAt = (sec: number) => {
  let k = 0;
  while (k + 1 < SHOTS.length && sec >= SHOTS[k + 1].at) k++;
  const sh = SHOTS[k];
  const end = k + 1 < SHOTS.length ? SHOTS[k + 1].at : VOICE_END;
  const p = Math.min(1, Math.max(0, (sec - sh.at) / (end - sh.at)));
  const e = sh.ease === "in" ? Easing.in(Easing.quad)(p) : sh.ease === "out" ? Easing.out(Easing.quad)(p) : sh.ease === "inout" ? Easing.inOut(Easing.cubic)(p) : p;
  const s = sh.s0 + (sh.s1 - sh.s0) * e;
  const ty = sh.y ?? FACE.y;
  let tx = 540 - FACE.x * s;
  let tyy = ty - FACE.y * s;
  tx = Math.min(0, Math.max(1080 - 1080 * s, tx));
  tyy = Math.min(0, Math.max(1920 - 1920 * s, tyy));
  return { s, tx, ty: tyy };
};

const ARoll: React.FC = () => {
  const f = useCurrentFrame();
  const { s, tx, ty } = camAt(f / 30);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>
        <OffthreadVideo src={staticFile("siconfio4/video.mp4")} style={{ width: 1080, height: 1920 }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 58%, rgba(10,20,40,.28) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ================= icons ================= */
const Icon: React.FC<{ d: string; size?: number; color?: string; sw?: number }> = ({ d, size = 34, color = BLUE, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IC = {
  doc: "M7 3h7l5 5v13H7zM14 3v5h5M10 12h6M10 16h6",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.4 3.6-8 8-8s8 3.6 8 8",
  team: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20c0-3.9 3.1-7 7-7s7 3.1 7 7M16 4a3.5 3.5 0 0 1 0 7M18 13c2.4.8 4 3.3 4 6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  x: "M6 6l12 12M18 6L6 18",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5",
  alert: "M12 3l10 18H2zM12 10v5M12 18h.01",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3",
  quote: "M7 7h4v4c0 3-2 5-4 6M15 7h4v4c0 3-2 5-4 6",
  arrow: "M12 5v14M6 13l6 6 6-6",
  undo: "M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
  id: "M3 5h18v12H3zM8 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5 15c0-1.7 1.3-3 3-3s3 1.3 3 3M14 9h5M14 13h4",
};

/* ================= building blocks ================= */
// White pill keyword card over the A-roll, with the blue "Sí" circle as its icon holder.
const Chip: React.FC<{ at: number; d: string; text: string; accent?: string; y?: number; dark?: boolean }> = ({ at, d, text, accent = BLUE, y = 470, dark }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = bounce(f, at);
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${k})`, opacity: Math.min(1, k * 1.5) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, background: dark ? INK : "#fff", borderRadius: 999, padding: "12px 32px 12px 12px", boxShadow: "0 18px 40px rgba(10,20,40,.28)" }}>
        <div style={{ width: 60, height: 60, borderRadius: 30, background: accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon d={d} size={34} color="#fff" sw={2.4} />
        </div>
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: dark ? "#fff" : INK, whiteSpace: "nowrap", letterSpacing: "-0.01em" }}>{text}</span>
      </div>
    </div>
  );
};

const Pill: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number; d?: string }> = ({ children, bg = BLUE, color = "#fff", size = 34, d }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, fontFamily: FONT, fontWeight: 700, fontSize: size, color, background: bg, borderRadius: 999, padding: "12px 30px", whiteSpace: "nowrap", boxShadow: "0 14px 34px rgba(10,20,40,.22)", border: bg === "#fff" ? `2px solid ${MIST}` : undefined }}>
    {d && <Icon d={d} size={size * 1.05} color={color} sw={2.6} />}
    {children}
  </div>
);

const PopIn: React.FC<{ at: number; top: number; children: React.ReactNode }> = ({ at, top, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, at)})` }}>{children}</div>;
};

/* ================= stage for the full-screen inserts ================= */
// Light stage like the logo (white / ice) with big blue circles echoing the "Sí" mark.
const StageBg: React.FC = () => {
  const f = useCurrentFrame();
  const beat = 1 + 0.04 * Math.max(0, Math.cos(((f / 30) * 124) / 60 * Math.PI * 2)) ** 8; // pulses on the 124 BPM bed
  const drift = Math.sin(f / 60) * 30;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #FFFFFF 0%, ${ICE} 60%, #E4EEF9 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", right: -330 + drift, top: 120, width: 760, height: 760, borderRadius: "50%", background: BLUE, opacity: 0.1, transform: `scale(${beat})` }} />
      <div style={{ position: "absolute", left: -260, bottom: 260 - drift, width: 620, height: 620, borderRadius: "50%", border: `46px solid ${BLUE}`, opacity: 0.08 }} />
      <div style={{ position: "absolute", left: 120, top: 330 + drift * 0.6, width: 34, height: 34, borderRadius: "50%", background: BLUE, opacity: 0.5 }} />
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${BLUE}22 2px, transparent 2px)`, backgroundSize: "44px 44px", transform: `translateY(${-(f % 44)}px)`, opacity: 0.6 }} />
    </AbsoluteFill>
  );
};

const StageLogo: React.FC = () => (
  <div style={{ position: "absolute", top: 440, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <Img src={staticFile("siconfio3/logo.png")} style={{ height: 66 }} />
  </div>
);

const Title: React.FC<{ at: number; top: number; children: React.ReactNode; size?: number; color?: string; shadow?: boolean }> = ({ at, top, children, size = 56, color = INK, shadow }) => {
  const f = useCurrentFrame();
  const k = soft(f, at, 10);
  return (
    <div style={{ position: "absolute", top, left: 70, right: 70, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.14, letterSpacing: "-0.02em", color, opacity: k, transform: `translateY(${(1 - k) * 24}px)`, textShadow: shadow ? "0 4px 24px rgba(0,0,0,.45)" : undefined }}>
      {children}
    </div>
  );
};

const B: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = BLUE }) => <span style={{ color: c }}>{children}</span>;

// Magnific 3D icon, floating with a gentle tilt.
const Illus3D: React.FC<{ src: string; at: number; x?: number; y: number; size: number; phase?: number }> = ({ src, at, x = 540, y, size, phase = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = bounce(f, at);
  const bob = Math.sin((f - at) / 16 + phase) * 10;
  const tilt = Math.sin((f - at) / 24 + phase) * 2;
  return <Img src={staticFile(src)} style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + bob, width: size, height: size, transform: `scale(${k}) rotate(${(1 - k) * -12 + tilt}deg)`, filter: "drop-shadow(0 26px 34px rgba(29,78,133,.25))" }} />;
};

/* ================= photo inserts (Magnific) ================= */
// Full-screen photo with a pan or dolly; `lift` zooms anchored on the bottom edge so a low face rises above the subtitles.
const Photo: React.FC<{ src: string; from: number; to: number; move?: "in" | "out" | "left" | "right"; originY?: number; lift?: number }> = ({ src, from, to, move = "in", originY = 50, lift }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [t(from), t(to)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  let transform = "";
  if (move === "in") transform = `scale(${1.02 + 0.12 * p})`;
  if (move === "out") transform = `scale(${1.14 - 0.12 * p})`;
  if (move === "left") transform = `scale(1.16) translateX(${36 - 72 * p}px)`;
  if (move === "right") transform = `scale(1.16) translateX(${-36 + 72 * p}px)`;
  if (lift) transform = `scale(${lift + 0.05 * p}) translateX(${move === "left" ? 24 - 48 * p : move === "right" ? -24 + 48 * p : 0}px)`;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: INK }}>
      <Img src={staticFile(src)} style={{ width: 1080, height: 1920, objectFit: "cover", transform, transformOrigin: lift ? "50% 100%" : `50% ${originY}%` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(15,25,40,.88) 0%, rgba(15,25,40,.55) 27%, transparent 45%, transparent 62%, rgba(15,25,40,.6) 100%)" }} />
    </AbsoluteFill>
  );
};

// P1 — or a systems integrator
const P1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Photo src="siconfio4/foto-integradores.jpg" from={1.857} to={3.7} move="right" />
      <Title at={t(1.95)} top={450} size={56} color="#fff" shadow>¿Eres <B c={SKY}>integrador</B> de sistemas?</Title>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", gap: 22 }}>
        <span style={{ transform: `scale(${bounce(f, t(1.95))})` }}><Pill bg="#fff" color={INK}>ERP</Pill></span>
        <span style={{ transform: `scale(${bounce(f, t(2.52))})` }}><Pill>Integrador</Pill></span>
      </div>
    </>
  );
};

// P2 — your client, with no ties to anyone on the black list
const P2: React.FC = () => (
  <>
    <Photo src="siconfio4/foto-certeza.jpg" from={19.947} to={22.3} move="left" />
    <Title at={t(20.0)} top={450} size={54} color="#fff" shadow>Tu cliente, <B c={SKY}>sin relación con nadie</B> en la lista</Title>
    <PopIn at={t(21.82)} top={1070}><Pill bg={OK} d={IC.check}>Sin coincidencias</Pill></PopIn>
  </>
);

/* ================= diagram inserts (light stage) ================= */
// G1 — suppliers or customers on the SAT black list
const G1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <StageLogo />
      <Title at={t(6.75)} top={550} size={54}>Ni proveedores ni clientes en la <B c={BAD}>lista negra</B></Title>
      <Illus3D src="siconfio3/lista.png" at={t(6.9)} y={900} size={380} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1090, display: "flex", justifyContent: "center", gap: 22 }}>
        <span style={{ transform: `scale(${bounce(f, t(7.0))})` }}><Pill bg="#fff" color={INK} d={IC.team}>Proveedores</Pill></span>
        <span style={{ transform: `scale(${bounce(f, t(7.3))})` }}><Pill bg="#fff" color={INK} d={IC.user}>Clientes</Pill></span>
      </div>
    </>
  );
};

// G2 — technical documentation at doc.siconf.io
const G2: React.FC = () => (
  <>
    <StageLogo />
    <Title at={t(11.4)} top={550} size={56}>Documentación <B>técnica</B> de la API</Title>
    <Illus3D src="siconfio4/docs.png" at={t(11.5)} y={880} size={400} />
    <PopIn at={t(12.76)} top={1080}><Pill d={IC.arrow}>doc.siconf.io</Pill></PopIn>
  </>
);

// G3 — one API from your ERP
const G3: React.FC = () => (
  <>
    <StageLogo />
    <Title at={t(17.5)} top={550} size={56}>Tu ERP, conectado <B>por API</B></Title>
    <Illus3D src="siconfio4/integracion.png" at={t(17.6)} y={890} size={440} />
  </>
);

// G4 — every status he names
const G4: React.FC = () => {
  const f = useCurrentFrame();
  const rows: [string, string, string, number][] = [
    ["No localizado", GREY, IC.search, 25.04],
    ["Presunto", WARN, IC.alert, 26.36],
    ["Definitivo", BAD, IC.x, 27.7],
    ["Desvirtuado", BLUE, IC.undo, 28.5],
  ];
  return (
    <>
      <StageLogo />
      <Title at={t(24.2)} top={540} size={50}>Ve el <B>estatus</B> de cada RFC</Title>
      {rows.map(([label, c, d, at], i) => {
        const k = bounce(f, t(at));
        const live = f >= t(rows[i + 1]?.[3] ?? 99) ? 0.45 : 1;
        return f < t(at) ? null : (
          <div key={label} style={{ position: "absolute", left: 210, right: 210, top: 650 + i * 128, display: "flex", alignItems: "center", gap: 18, background: "#fff", borderRadius: 999, padding: "14px 26px 14px 14px", border: `3px solid ${c}`, boxShadow: "0 16px 36px rgba(10,20,40,.14)", transform: `translateX(${(1 - k) * -70}px)`, opacity: Math.min(1, k * 1.4) * live }}>
            <div style={{ width: 64, height: 64, borderRadius: 32, background: c, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={d} size={36} color="#fff" sw={2.8} /></div>
            <span style={{ flex: 1, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: INK }}>{label}</span>
          </div>
        );
      })}
    </>
  );
};

// End card — certainty without tax risks, connect your ERP
const G9: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Title at={t(31.6)} top={450} size={52}>Sin <B>riesgos fiscales</B></Title>
      <Illus3D src="siconfio3/escudo.png" at={t(31.6)} y={690} size={300} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 870, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(32.2))})` }}>
        <Img src={staticFile("siconfio3/logo.png")} style={{ width: 720 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1075, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 30, color: GREY, opacity: soft(f, t(32.6), 10) }}>Ecosistema Detecno</div>
      <PopIn at={t(33.35)} top={1150}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, background: BLUE, borderRadius: 999, padding: "18px 40px", boxShadow: "0 18px 40px rgba(51,114,177,.4)" }}>
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#fff" }}>Conecta tu ERP</span>
        </div>
      </PopIn>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1250, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 34, color: BLUE, opacity: soft(f, t(33.7), 10) }}>doc.siconf.io</div>
    </>
  );
};

// photos carry their own background, diagrams sit on the light stage
const PHOTOS = new Set<React.FC>([P1, P2]);

const INSERTS: { from: number; to: number; C: React.FC }[] = [
  { from: 1.857, to: 3.567, C: P1 },
  { from: 6.687, to: 8.471, C: G1 },
  { from: 11.3, to: 15.459, C: G2 },
  { from: 17.4, to: 19.947, C: G3 },
  { from: 19.947, to: 22.183, C: P2 },
  { from: 24.125, to: 29.103, C: G4 },
  { from: 31.499, to: 37.0, C: G9 },
];

const TR = 7; // frames of the zoom + blur transition

// Back-to-back inserts cross-fade instead of zooming out to the A-roll.
const Insert: React.FC<{ from: number; to: number; C: React.FC }> = ({ from, to, C }) => {
  const f = useCurrentFrame();
  const a = t(from);
  const b = t(to);
  const prevJoined = INSERTS.some((i) => Math.abs(i.to - from) < 0.01);
  const nextJoined = INSERTS.some((i) => Math.abs(i.from - to) < 0.01);
  if (f < a - (prevJoined ? 6 : 0) || f >= b + (nextJoined ? 0 : TR)) return null;
  const bg = PHOTOS.has(C) ? null : <StageBg />;
  const pin = prevJoined ? interpolate(f, [a - 6, a], [0, 1], clamp) : interpolate(f, [a, a + TR], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pout = nextJoined ? 0 : interpolate(f, [b, b + TR], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const scale = pout > 0 ? 1 + 0.12 * pout : prevJoined ? 1.04 - 0.04 * pin : 1;
  const blur = pout > 0 ? 14 * pout : prevJoined ? 6 * (1 - pin) : 0;
  const opacity = pout > 0 ? 1 - pout : prevJoined ? pin : 1;
  // entry from the A-roll: circle reveal from the centre, like the "Sí" mark
  const r = prevJoined ? 150 : interpolate(f, [a - 1, a + TR + 2], [0, 150], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ opacity, transform: `scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, clipPath: r < 150 ? `circle(${r}% at 50% 48%)` : undefined }}>
      {bg}
      <C />
    </AbsoluteFill>
  );
};

// Blue ring riding the edge of the circle reveal.
const CircleWipes: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {INSERTS.filter((i) => !INSERTS.some((j) => Math.abs(j.to - i.from) < 0.01)).map(({ from }) => {
        const a = t(from);
        if (f < a - 1 || f > a + TR + 4) return null;
        const p = interpolate(f, [a - 1, a + TR + 2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        const d = 2 * p * 1.5 * (Math.hypot(1080, 1920) / Math.SQRT2); // same radius as clip-path circle(150%)
        return <div key={from} style={{ position: "absolute", left: 540 - d / 2, top: 0.48 * 1920 - d / 2, width: d, height: d, borderRadius: "50%", border: `${26 * (1 - p) + 8}px solid ${BLUE}`, opacity: 1 - p * 0.6 }} />;
      })}
    </>
  );
};

// Punch-zoom + blur on the A-roll while an insert goes out.
const ARollWithWhips: React.FC = () => {
  const f = useCurrentFrame();
  let k = 0;
  for (const { from, to } of INSERTS) {
    const a = t(from);
    const b = t(to);
    k = Math.max(k, interpolate(f, [a - 2, a + TR], [0, 0.6], clamp) * interpolate(f, [a + TR, a + TR + 1], [1, 0], clamp));
    k = Math.max(k, interpolate(f, [b, b + TR], [1, 0], clamp) * (f >= b ? 1 : 0));
  }
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + 0.1 * k})`, filter: k > 0.05 ? `blur(${10 * k}px)` : undefined }}>
      <ARoll />
    </AbsoluteFill>
  );
};

/* ================= overlays on the A-roll ================= */
const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const show = (a: number, b: number) => f >= t(a) && f < t(b);
  const out = (b: number) => interpolate(f, [t(b) - 4, t(b)], [1, 0], clamp);
  return (
    <>
      {show(0, 1.93) && (
        <div style={{ opacity: out(1.93) }}>
          <Chip at={t(1.26)} d={IC.id} text="¿Tienes un ERP?" y={470} dark />
        </div>
      )}
      {show(3.5, 6.76) && (
        <div style={{ opacity: out(6.76) }}>
          <Chip at={t(4.08)} d={IC.shield} text="Garantiza a tu cliente" y={470} />
        </div>
      )}
      {show(8.4, 11.37) && (
        <div style={{ opacity: out(11.37) }}>
          <Chip at={t(9.96)} d={IC.arrow} text="Conéctate a nuestra API" y={470} />
        </div>
      )}
      {show(15.4, 17.47) && (
        <div style={{ opacity: out(17.47) }}>
          <Chip at={t(16.12)} d={IC.doc} text="Documentación técnica" y={470} dark />
        </div>
      )}
      {show(22.1, 24.2) && (
        <div style={{ opacity: out(24.2) }}>
          <Chip at={t(23.36)} d={IC.search} text="Podrás ver su estatus" y={470} />
        </div>
      )}
      {show(29.05, 31.57) && (
        <div style={{ opacity: out(31.57) }}>
          <Chip at={t(29.96)} d={IC.check} text="Certeza para tus clientes" accent={OK} y={470} />
        </div>
      )}
    </>
  );
};

/* ================= brand bug on the A-roll ================= */
const LogoBug: React.FC = () => {
  const f = useCurrentFrame();
  const inInsert = INSERTS.some(({ from, to }) => f >= t(from) - 2 && f < t(to) + TR);
  const o = interpolate(f, [6, 18], [0, 1], clamp) * (inInsert ? 0 : 1);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ background: "rgba(255,255,255,.96)", borderRadius: 999, padding: "10px 26px", boxShadow: "0 10px 26px rgba(10,20,40,.2)" }}>
        <Img src={staticFile("siconfio3/logo.png")} style={{ height: 50, display: "block" }} />
      </div>
    </div>
  );
};

/* ================= subtitles ================= */
type Word = [string, number];
const WORDS: Word[] = [
  ["¿Tienes", 0.58], ["un", 1.06], ["*ERP", 1.26], ["o", 1.86], ["eres", 2.08], ["un", 2.3], ["*integrador", 2.52], ["de", 2.88], ["sistemas", 3.14], ["y", 3.52], ["quieres", 3.8], ["*garantizar", 4.08], ["que", 4.74], ["tu", 4.9], ["cliente", 5.06], ["no", 5.52], ["tenga", 5.7], ["ni", 5.94], ["*proveedores", 6.22], ["o", 6.7], ["*clientes", 6.94], ["en", 7.38], ["la", 7.5], ["*lista", 7.58], ["*negra", 7.82], ["del", 8.08], ["*SAT?", 8.26],
  ["Te", 8.52], ["invito", 8.72], ["a", 8.96], ["conectarte", 9.14], ["a", 9.5], ["nuestra", 9.62], ["*API", 9.96], ["donde", 10.46], ["puedes", 10.78], ["ver", 11.1], ["la", 11.3], ["*documentación", 11.5], ["en", 12.18], ["la", 12.28], ["página", 12.4], ["*doc.siconf.io", 12.76],
  ["donde", 15.42], ["podrás", 15.8], ["ver", 16.12], ["la", 16.3], ["documentación", 16.48], ["técnica", 17.1], ["para", 17.54], ["que", 17.8], ["a", 18.0], ["través", 18.04], ["de", 18.24], ["una", 18.44], ["*API", 18.62], ["puedas", 18.86], ["garantizar", 19.22], ["que", 19.98], ["tu", 20.2], ["cliente", 20.34], ["no", 20.74], ["tenga", 20.94], ["relación", 21.16], ["con", 21.56], ["*nadie", 21.82], ["en", 22.14], ["la", 22.4], ["*lista", 22.5], ["*negra", 22.76], ["del", 23.0], ["*SAT.", 23.2],
  ["Podrás", 23.36], ["ver", 23.76], ["si", 24.12], ["ponen", 24.38], ["a", 24.64], ["alguien", 24.74], ["como", 24.86], ["no", 25.04], ["*localizado,", 25.16],
  ["como", 26.2], ["*presunto", 26.36], ["o", 26.94], ["*definitivo", 27.7], ["o", 28.3], ["*desvirtuado", 28.5], ["y", 29.12], ["así", 29.48], ["dar", 29.68], ["*certeza", 29.96], ["a", 30.56], ["tus", 30.82], ["*clientes", 31.0], ["de", 31.62], ["no", 31.82], ["tener", 31.94], ["*riesgos", 32.2], ["*fiscales.", 32.6],
];

// Pages: break on punctuation or when the page gets too long for two lines.
const PAGES: { words: Word[]; start: number; end: number }[] = (() => {
  const pages: Word[][] = [];
  let cur: Word[] = [];
  let len = 0;
  for (const w of WORDS) {
    const txt = w[0].replace("*", "");
    const last = cur.length ? cur[cur.length - 1][0].replace("*", "") : "";
    const weak = /^(a|o|y|que|de|la|el|los|un|una|te|le|tu|en|se|si|al|del|por|con)$/i.test(last);
    if (cur.length && len + txt.length + 1 > (weak ? 48 : 40)) {
      pages.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(w);
    len += txt.length + 1;
    if (/[.,?:]$/.test(txt) && len > 14) {
      pages.push(cur);
      cur = [];
      len = 0;
    }
  }
  if (cur.length) pages.push(cur);
  return pages.map((p, i) => ({
    words: p,
    start: p[0][1] - 0.12,
    end: i + 1 < pages.length ? pages[i + 1][0][1] - 0.12 : VOICE_END + 0.25,
  }));
})();

const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / 30;
  const page = PAGES.find((p) => sec >= p.start && sec < p.end);
  if (!page) return null;
  const start = t(page.start);
  const isLast = page === PAGES[PAGES.length - 1];
  const o = isLast ? interpolate(f, [start, start + 4, t(page.end) - 6, t(page.end)], [0, 1, 1, 0], clamp) : interpolate(f, [start, start + 4], [0, 1], clamp);
  const y = interpolate(f, [start, start + 6], [16, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    // bottom edge at y = 1350; faces and graphics stay above y ≈ 1170
    <div style={{ position: "absolute", left: 80, right: 80, bottom: 1920 - 1350, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${y}px)` }}>
      <div style={{ background: "rgba(22,24,28,.92)", borderRadius: 24, padding: "14px 28px 16px", maxWidth: 940, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 40, lineHeight: 1.24, color: "#fff", boxShadow: "0 14px 34px rgba(0,0,0,.3)", borderBottom: `4px solid ${BLUE}` }}>
        {page.words.map(([w, at], i) => {
          const key = w.startsWith("*");
          const on = sec >= at - 0.08;
          const pop = key && on ? spring({ frame: f - t(at - 0.08), fps: 30, config: { damping: 9, stiffness: 180 } }) : 1;
          return (
            <React.Fragment key={i}>
              {i ? " " : ""}
              <span style={{ display: "inline-block", color: key && on ? SKY : "#fff", fontWeight: key ? 800 : 700, opacity: on ? 1 : 0.4, transform: `scale(${0.8 + 0.2 * pop})` }}>{key ? w.slice(1) : w}</span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/* ================= sound ================= */
const WHOOSHES = INSERTS.filter((i) => !INSERTS.some((j) => Math.abs(j.to - i.from) < 0.01)).map((i) => i.from);
const POPS = [1.26, 1.95, 2.52, 4.08, 7.0, 7.3, 9.96, 12.76, 16.12, 21.82, 23.36, 25.04, 26.36, 27.7, 28.5, 29.96, 32.2, 33.35];

const Sound: React.FC = () => (
  <>
    <Audio src={staticFile("music/siconfio4.wav")} volume={(f) => interpolate(f, [0, 10, t(VOICE_END), t(VOICE_END) + 10, SICONFIO4_DURATION - 30, SICONFIO4_DURATION], [0, 0.2, 0.2, 0.38, 0.38, 0], clamp)} />
    {WHOOSHES.map((s) => (
      <Sequence key={`w${s}`} from={Math.max(0, t(s) - 4)} durationInFrames={30}>
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.22} />
      </Sequence>
    ))}
    {POPS.map((s) => (
      <Sequence key={`p${s}`} from={t(s)} durationInFrames={10}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.12} />
      </Sequence>
    ))}
  </>
);

/* ================= Meta safe zone guide (preview only) ================= */
const SafeZone: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 270, background: "rgba(255,0,0,.25)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 672, background: "rgba(255,0,0,.25)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 285, height: 1350, border: "4px dashed #ffde00" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 420, height: 1080, border: "4px dashed #00ff6a" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1170, height: 2, background: "#ffde00" }} />
  </AbsoluteFill>
);

/* ================= composition ================= */
export const Siconfio4Video: React.FC<{ showSafeZone?: boolean }> = ({ showSafeZone = false }) => {
  const [handle] = useState(() => delayRender("Loading fonts"));
  useEffect(() => {
    fontsLoaded.then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <ARollWithWhips />
      <Overlays />
      <LogoBug />
      {INSERTS.map((i) => (
        <Insert key={i.from} {...i} />
      ))}
      <CircleWipes />
      <Subtitles />
      <Sound />
      {showSafeZone && <SafeZone />}
    </AbsoluteFill>
  );
};
