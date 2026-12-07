// Fispal #3 — "¿Estás preocupado si el SAT y tú tienen la misma información de
// CFDI?" Talking-head edit for Meta Ads with the Fispal Brand Toolkit (Canva
// DAHZaAa3ODw): violeta de texto #280F92 and azul noche #0A1337 for structure,
// menta #59F2B2 for emphasis and CTA, coral #FF7777 only for alerts, Poppins.
//
// Same system as Exppedify #4/#5: the good take only (from 24 s of the raw
// file), no silences, 1.1×, virtual camera with close-ups and dolly moves,
// blur-zoom inserts, keyword cards, subtitles with the bottom edge at y = 1300.
// New here: editorial photos generated with Magnific (public/fispal3/foto-*.jpg,
// shown full-screen with a slow dolly) and two new glass 3D objects in the
// brand style (buzon.png, escudo.png) next to the existing Fispal illustrations.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { fontsLoaded } from "../fispal/theme";

export const FISPAL3_DURATION = 1710; // 57 s at 30 fps (53.8 s of voice + end card)
const VOICE_END = 53.84;

const NIGHT = "#0A1337"; // azul noche
const NAVY = "#280F92"; // violeta de texto
const INK = "#280F92";
const BLUE = "#4124D5"; // violeta luminoso
const TURQ = "#59F2B2"; // menta brillante: énfasis y CTA
const CYAN = "#DAD4FF"; // lavanda clara
const ICE = "#F8F9FE"; // blanco frío
const GREY = "#4A5579";
const RED = "#FF7777"; // coral funcional: solo alertas
const FONT = "Poppins";
const SANS = "Poppins";

const t = (sec: number) => Math.round(sec * 30);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const bounce = (f: number, at: number) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: 11, stiffness: 160 } }));
const soft = (f: number, at: number, dur = 12) => interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

/* ================= virtual camera ================= */
const FACE = { x: 520, y: 870 };
type Shot = { at: number; s0: number; s1: number; y?: number; ease?: "in" | "out" | "inout" };
const SHOTS: Shot[] = [
  { at: 0, s0: 1.6, s1: 1.76, y: 840 }, // close-up, push in on the hook
  { at: 1.948, s0: 1.3, s1: 1.3 }, // (under the photo)
  { at: 4.633, s0: 1.02, s1: 1.12 }, // wide, slow dolly in with the tiles
  { at: 8.86, s0: 1.2, s1: 1.2 },
  { at: 26.69, s0: 1.48, s1: 1.76, y: 840, ease: "in" }, // close-up push in: "automatizar"
  { at: 31.291, s0: 1.55, s1: 1.0, y: 860, ease: "inout" }, // dolly out: "programar, dar de alta"
  { at: 35.315, s0: 1.2, s1: 1.2 },
  { at: 44.752, s0: 1.24, s1: 1.36, y: 880 }, // medium: "antes de que te caiga el SAT"
  { at: 48.775, s0: 1.42, s1: 1.74, y: 840, ease: "in" }, // push in on the close
];

const camAt = (sec: number) => {
  let k = 0;
  while (k + 1 < SHOTS.length && sec >= SHOTS[k + 1].at) k++;
  const sh = SHOTS[k];
  const end = k + 1 < SHOTS.length ? SHOTS[k + 1].at : VOICE_END;
  const p = Math.min(1, Math.max(0, (sec - sh.at) / (end - sh.at)));
  const e = sh.ease === "in" ? Easing.in(Easing.quad)(p) : sh.ease === "inout" ? Easing.inOut(Easing.cubic)(p) : p;
  const s = sh.s0 + (sh.s1 - sh.s0) * e;
  const ty = sh.y ?? FACE.y;
  // keep the face at (540, ty) without uncovering the frame edges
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
        <OffthreadVideo src={staticFile("fispal3/video.mp4")} style={{ width: 1080, height: 1920 }} />
      </AbsoluteFill>
      {/* soft vignette so the cards and subtitles read on the white wall */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(20,14,104,.28) 100%)" }} />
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
  building: "M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6M9 11h.01M15 11h.01",
  mail: "M3 6h18v12H3zM3 6l9 7 9-7",
  printer: "M7 8V3h10v5M5 8h14a2 2 0 0 1 2 2v6h-4v4H7v-4H3v-6a2 2 0 0 1 2-2zM9 16h6",
  folder: "M3 7h6l2 2h10v10H3z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  x: "M6 6l12 12M18 6L6 18",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  repeat: "M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3",
  one: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M11 13l2-1v6",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  weight: "M6 8h12l2 12H4zM9 8a3 3 0 0 1 6 0",
  tangle: "M4 12c2-6 6 6 8 0s6-6 8 0M4 7c3 0 4 10 8 10s5-10 8-10",
  sliders: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4",
  smile: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01",
  alert: "M12 3l10 18H2zM12 10v5M12 18h.01",
  id: "M3 5h18v12H3zM8 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5 15c0-1.7 1.3-3 3-3s3 1.3 3 3M14 9h5M14 13h4",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  arrow: "M5 12h14M13 6l6 6-6 6",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3",
  cart: "M3 4h2l2.5 11h11L21 7H6.5M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
  chart: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6",
  scale: "M12 3v18M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0zM8 21h8",
  sort: "M4 6h10M4 12h7M4 18h4M17 4v16M14 17l3 3 3-3",
  share: "M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4",
  pin: "M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
};

/* ================= building blocks ================= */
const Tile: React.FC<{ x: number; y: number; size?: number; d: string; at: number; label?: string; color?: string; bg?: string; phase?: number; labelColor?: string; onWall?: boolean }> = ({ x, y, size = 150, d, at, label, color = BLUE, bg = "#fff", phase = 0, labelColor = "#fff", onWall = false }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const bob = Math.sin((f - at) / 14 + phase) * 5;
  return (
    <div style={{ position: "absolute", left: x - 160, top: y - size / 2 + bob, width: 320, transform: `scale(${bounce(f, at)})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div style={{ width: size, height: size, borderRadius: size * 0.26, background: bg, boxShadow: "0 22px 44px rgba(10,6,90,.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon d={d} size={size * 0.5} color={color} sw={2} />
      </div>
      {label && <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, color: labelColor, whiteSpace: "nowrap", ...(onWall ? { background: NAVY, borderRadius: 999, padding: "6px 18px" } : {}) }}>{label}</span>}
    </div>
  );
};

// White pill used as a keyword card over the A-roll.
const Chip: React.FC<{ at: number; d: string; text: string; accent?: string; y?: number; x?: number; dark?: boolean }> = ({ at, d, text, accent = BLUE, y = 470, x, dark }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = bounce(f, at);
  return (
    <div style={{ position: "absolute", top: y, left: x ?? 0, right: x === undefined ? 0 : undefined, display: "flex", justifyContent: "center", transform: `scale(${k})`, opacity: Math.min(1, k * 1.5) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, background: dark ? NAVY : "#fff", borderRadius: 999, padding: "14px 30px 14px 16px", boxShadow: "0 18px 40px rgba(20,14,104,.3)" }}>
        <div style={{ width: 58, height: 58, borderRadius: 29, background: accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon d={d} size={34} color={accent === TURQ ? NAVY : "#fff"} sw={2.4} />
        </div>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: dark ? "#fff" : INK, whiteSpace: "nowrap" }}>{text}</span>
      </div>
    </div>
  );
};

// Rounded white card floating over the A-roll (top band of the safe zone).
const Card: React.FC<{ at: number; top?: number; width?: number; children: React.ReactNode }> = ({ at, top = 450, width = 860, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = bounce(f, at);
  return (
    <div style={{ position: "absolute", top, left: (1080 - width) / 2, width, transform: `translateY(${(1 - k) * -30}px) scale(${0.9 + 0.1 * k})`, opacity: Math.min(1, k * 1.4), background: "rgba(255,255,255,.97)", borderRadius: 32, padding: "26px 32px", boxShadow: "0 26px 60px rgba(20,14,104,.32)", border: "1px solid rgba(20,14,104,.06)" }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number }> = ({ children, bg = TURQ, color = NAVY, size = 28 }) => (
  <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, color, background: bg, borderRadius: 999, padding: "8px 22px", whiteSpace: "nowrap" }}>{children}</span>
);

/* ================= stage for the full-screen inserts ================= */
const StageBg: React.FC = () => {
  const f = useCurrentFrame();
  const beat = 1 + 0.05 * Math.max(0, Math.cos(((f / 30) * 124) / 60 * Math.PI * 2)) ** 8; // pulses on the 124 BPM bed
  return (
    <AbsoluteFill style={{ background: `linear-gradient(165deg, ${BLUE} 0%, ${NAVY} 45%, ${NIGHT} 100%)` }}>
      <div style={{ position: "absolute", right: -260, top: 240, width: 760, height: 760, borderRadius: "50%", background: `radial-gradient(circle, ${BLUE}aa 0%, ${CYAN}22 45%, transparent 70%)`, filter: "blur(40px)", transform: `scale(${beat})` }} />
      <div style={{ position: "absolute", left: -300, top: 980, width: 820, height: 820, borderRadius: "50%", background: `radial-gradient(circle, ${TURQ}44 0%, ${TURQ}11 45%, transparent 70%)`, filter: "blur(40px)", transform: `scale(${beat})` }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.07) 2px, transparent 2px)", backgroundSize: "44px 44px", transform: `translateY(${-(f % 44)}px)` }} />
    </AbsoluteFill>
  );
};

const StageLogo: React.FC = () => (
  <div style={{ position: "absolute", top: 440, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <Img src={staticFile("brand/fispal-logo-white.png")} style={{ height: 64 }} />
  </div>
);

const Title: React.FC<{ at: number; top: number; children: React.ReactNode; size?: number; color?: string }> = ({ at, top, children, size = 54, color = "#fff" }) => {
  const f = useCurrentFrame();
  const k = soft(f, at, 10);
  return (
    <div style={{ position: "absolute", top, left: 70, right: 70, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.15, color, opacity: k, transform: `translateY(${(1 - k) * 24}px)`, textShadow: "0 4px 24px rgba(10,19,55,.35)" }}>
      {children}
    </div>
  );
};

// Brand 3D asset (existing Fispal illustrations or the new Magnific ones), floating.
const Illus3D: React.FC<{ src: string; at: number; x?: number; y: number; size: number; phase?: number }> = ({ src, at, x = 540, y, size, phase = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = bounce(f, at);
  const bob = Math.sin((f - at) / 16 + phase) * 10;
  return <Img src={staticFile(src)} style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + bob, width: size, height: size, transform: `scale(${k}) rotate(${(1 - k) * -12}deg)` }} />;
};

/* ================= photo inserts (Magnific) ================= */
// Full-screen photo with a slow dolly and a violet wash at the top for the title.
const Photo: React.FC<{ src: string; from: number; to: number; push?: "in" | "out"; originY?: number }> = ({ src, from, to, push = "in", originY = 50 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [t(from), t(to)], [0, 1], clamp);
  const s = push === "in" ? 1.0 + 0.12 * p : 1.12 - 0.12 * p;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: NIGHT }}>
      <Img src={staticFile(src)} style={{ width: 1080, height: 1920, objectFit: "cover", transform: `scale(${s})`, transformOrigin: `50% ${originY}%` }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NIGHT}e6 0%, ${NAVY}99 26%, transparent 46%, transparent 58%, ${NIGHT}99 100%)` }} />
    </AbsoluteFill>
  );
};

const P1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Photo src="fispal3/foto-preocupada.jpg" from={1.948} to={4.7} originY={35} />
      <Title at={t(2.1)} top={450} size={56}>¿El SAT y tú tienen</Title>
      <Title at={t(3.2)} top={525} size={56}><span style={{ color: TURQ }}>la misma información?</span></Title>
      <div style={{ position: "absolute", left: 0, right: 0, top: 630, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(4.1))})` }}>
        <Tag size={34}>CFDI</Tag>
      </div>
    </>
  );
};

const P2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Photo src="fispal3/foto-visita.jpg" from={11.694} to={15.2} push="out" originY={55} />
      <Title at={t(11.8)} top={450} size={54}>Cuando el SAT <span style={{ color: TURQ }}>llega a tu empresa…</span></Title>
      <div style={{ position: "absolute", left: 0, right: 0, top: 620, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(14.5))})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, background: RED, borderRadius: 999, padding: "14px 32px", boxShadow: "0 16px 36px rgba(255,119,119,.45)" }}>
          <Icon d={IC.search} size={40} color="#fff" sw={2.6} />
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: "#fff" }}>Ya detectó algo</span>
        </div>
      </div>
    </>
  );
};

const P3: React.FC = () => {
  const f = useCurrentFrame();
  const bar = (at: number) => interpolate(f, [at, at + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const off = f >= t(22.3);
  return (
    <>
      <Photo src="fispal3/foto-cuadre.jpg" from={20.336} to={23.85} originY={60} />
      <Title at={t(20.5)} top={450} size={54}>Tu declaración <span style={{ color: off ? RED : TURQ }}>no cuadra</span></Title>
      <div style={{ position: "absolute", left: 110, right: 110, top: 560, background: "rgba(255,255,255,.96)", borderRadius: 30, padding: "24px 30px", boxShadow: "0 22px 50px rgba(10,19,55,.4)", opacity: soft(f, t(21.0), 8) }}>
        {[["Tu declaración", 0.92, t(21.1), BLUE], ["Lo que tiene el SAT", 0.64, t(22.2), off ? RED : BLUE]].map(([l, w, at, c], i) => (
          <div key={i} style={{ marginTop: i ? 16 : 0 }}>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, color: GREY }}>{l as string}</div>
            <div style={{ height: 24, borderRadius: 12, background: "#ECEAF7", marginTop: 6, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${(w as number) * 100 * bar(at as number)}%`, borderRadius: 12, background: c as string }} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

/* ================= diagram inserts ================= */
// G1 — the SAT already has everything in the buzón tributario
const G1: React.FC = () => (
  <>
    <StageLogo />
    <Title at={t(9.0)} top={530} size={50}>El SAT ya tiene todo en el <span style={{ color: TURQ }}>buzón tributario</span></Title>
    <Illus3D src="fispal3/buzon.png" at={t(9.5)} y={900} size={480} />
  </>
);

// G2 — supplier or client on the blacklists
const G2: React.FC = () => {
  const f = useCurrentFrame();
  const rows: [string, string, number, number][] = [
    ["Tu proveedor", IC.building, 16.9, 17.9],
    ["Tu cliente", IC.user, 18.8, 19.85],
  ];
  return (
    <>
      <StageLogo />
      <Title at={t(15.3)} top={530} size={48}>Alguna operación con…</Title>
      {rows.map(([l, d, at, badgeAt], i) => {
        const flagged = f >= t(badgeAt);
        return (
          <div key={l} style={{ position: "absolute", left: 110, right: 110, top: 660 + i * 190, display: "flex", alignItems: "center", gap: 22, background: "#fff", borderRadius: 30, padding: "26px 30px", border: `4px solid ${flagged ? RED : "transparent"}`, boxShadow: "0 22px 50px rgba(10,19,55,.4)", transform: `scale(${bounce(f, t(at))})` }}>
            <div style={{ width: 84, height: 84, borderRadius: 24, background: ICE, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={d} size={50} color={BLUE} sw={2.2} /></div>
            <span style={{ flex: 1, fontFamily: FONT, fontWeight: 700, fontSize: 42, color: INK }}>{l}</span>
            <div style={{ transform: `scale(${bounce(f, t(badgeAt))})` }}>
              <Tag size={28} bg={RED} color="#fff">Lista negra</Tag>
            </div>
          </div>
        );
      })}
    </>
  );
};

// G3 — fispal.mx automates download and audit
const G3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(23.9))})` }}>
        <Img src={staticFile("brand/fispal-logo-white.png")} style={{ width: 620 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(24.45))})` }}>
        <Tag size={44}>fispal.mx</Tag>
      </div>
      <Illus3D src="fispal/illus/plataforma.png" at={t(25.9)} y={1010} size={330} />
    </>
  );
};

// G4 — Fispal downloads all your CFDIs for you
const G4: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [t(37.2), t(39.4)], [0, 100], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <>
      <StageLogo />
      <Title at={t(35.4)} top={530} size={50}>Descarga <span style={{ color: TURQ }}>automática</span> de tus CFDIs</Title>
      <Illus3D src="fispal/illus/nube-descarga.png" at={t(35.6)} x={360} y={860} size={360} />
      <Illus3D src="fispal/illus/pila-xml.png" at={t(37.2)} x={740} y={860} size={340} phase={1} />
      <div style={{ position: "absolute", left: 140, right: 140, top: 1070, height: 26, borderRadius: 13, background: "rgba(255,255,255,.15)", overflow: "hidden", opacity: soft(f, t(37.2), 8) }}>
        <div style={{ height: "100%", width: `${n}%`, borderRadius: 13, background: TURQ }} />
      </div>
    </>
  );
};

// G5 — cross your CFDIs against your accounting, via Excel or APIs
const G5: React.FC = () => {
  const f = useCurrentFrame();
  const link = interpolate(f, [t(40.2), t(41.4)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const col = (title: string, d: string, x: number, at: number) => (
    <div style={{ position: "absolute", left: x, top: 650, width: 360, background: "#fff", borderRadius: 30, padding: "24px 24px 20px", boxShadow: "0 22px 50px rgba(10,19,55,.4)", transform: `scale(${bounce(f, at)})` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
        <Icon d={d} size={40} color={BLUE} sw={2.2} />
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: INK }}>{title}</span>
      </div>
      {[0.9, 0.7, 0.8, 0.6].map((w, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12 }}>
          <div style={{ flex: 1, height: 16, borderRadius: 8, background: "#ECEAF7" }}><div style={{ width: `${w * 100}%`, height: "100%", borderRadius: 8, background: CYAN }} /></div>
          <div style={{ width: 30, height: 30, borderRadius: 15, background: link > (i + 1) / 5 ? TURQ : "#ECEAF7", display: "flex", alignItems: "center", justifyContent: "center" }}>{link > (i + 1) / 5 && <Icon d={IC.check} size={20} color={NAVY} sw={3.2} />}</div>
        </div>
      ))}
    </div>
  );
  return (
    <>
      <StageLogo />
      <Title at={t(40.2)} top={530} size={48}>Crúzalos contra <span style={{ color: TURQ }}>tu contabilidad</span></Title>
      {col("CFDIs", IC.doc, 120, t(40.2))}
      {col("Contabilidad", IC.chart, 600, t(41.3))}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M480 800 L600 800 M480 880 L600 880" stroke={TURQ} strokeWidth={6} strokeDasharray="10 10" strokeDashoffset={-f * 2} opacity={link} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center", gap: 24 }}>
        <span style={{ transform: `scale(${bounce(f, t(43.0))})` }}><Tag size={36} bg="#fff" color={INK}>Excel</Tag></span>
        <span style={{ transform: `scale(${bounce(f, t(44.3))})` }}><Tag size={36}>APIs</Tag></span>
      </div>
    </>
  );
};

// End card — blinda tu operación
const G9: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Illus3D src="fispal3/escudo.png" at={t(51.6)} y={620} size={340} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(51.9))})` }}>
        <Img src={staticFile("brand/fispal-logo-white.png")} style={{ width: 520 }} />
      </div>
      <Title at={t(52.3)} top={1000} size={56}>Blinda <span style={{ color: TURQ }}>tu operación</span></Title>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(54.0))})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, background: TURQ, borderRadius: 999, padding: "20px 42px", boxShadow: "0 18px 40px rgba(89,242,178,.35)" }}>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 42, color: NAVY }}>Conoce fispal.mx</span>
          <Icon d={IC.arrow} size={42} color={NAVY} sw={2.6} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1215, textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 28, color: "rgba(255,255,255,.7)", opacity: soft(f, t(54.5), 10) }}>Ecosistema Detecno</div>
    </>
  );
};

// photos carry their own background, diagrams sit on the violet stage
const PHOTOS = new Set<React.FC>([P1, P2, P3]);

const INSERTS: { from: number; to: number; C: React.FC }[] = [
  { from: 1.948, to: 4.633, C: P1 },
  { from: 8.86, to: 11.694, C: G1 },
  { from: 11.694, to: 15.156, C: P2 },
  { from: 15.156, to: 20.336, C: G2 },
  { from: 20.336, to: 23.791, C: P3 },
  { from: 23.791, to: 26.69, C: G3 },
  { from: 35.315, to: 40.118, C: G4 },
  { from: 40.118, to: 44.752, C: G5 },
  { from: 51.584, to: 57.5, C: G9 },
];

const TR = 7; // frames of the blur-zoom transition

// Back-to-back inserts cross-fade (photo ↔ stage) instead of zooming out to the A-roll.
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
  const scale = pout > 0 ? 1 + 0.12 * pout : prevJoined ? 1.04 - 0.04 * pin : 0.9 + 0.1 * pin;
  const blur = pout > 0 ? 14 * pout : prevJoined ? 6 * (1 - pin) : 14 * (1 - pin);
  const opacity = pout > 0 ? 1 - pout : pin;
  return (
    <AbsoluteFill style={{ opacity, transform: `scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      {bg}
      <C />
    </AbsoluteFill>
  );
};

// Punch-zoom + blur on the A-roll while an insert comes in or goes out.
const ARollWithWhips: React.FC = () => {
  const f = useCurrentFrame();
  let k = 0;
  for (const { from, to } of INSERTS) {
    const a = t(from);
    const b = t(to);
    k = Math.max(k, interpolate(f, [a - 2, a + TR], [0, 1], clamp) * interpolate(f, [a + TR, a + TR + 1], [1, 0], clamp));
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
      {show(0, 2.0) && (
        <div style={{ opacity: out(2.0) }}>
          <Chip at={t(0.4)} d={IC.alert} text="¿Te preocupa?" accent={BLUE} y={470} />
        </div>
      )}
      {show(4.6, 8.9) && (
        <div style={{ opacity: out(8.9) }}>
          <Tile x={330} y={560} d={IC.building} at={t(6.82)} label="Empresas" size={128} onWall />
          <Tile x={750} y={560} d={IC.user} at={t(7.6)} label="Personas físicas" size={128} phase={1} onWall />
          <Chip at={t(5.4)} d={IC.alert} text="Una preocupación real" accent={BLUE} y={760} />
        </div>
      )}
      {show(26.6, 31.35) && (
        <div style={{ opacity: out(31.35) }}>
          <Card at={t(27.3)} top={450} width={820}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ width: 64, height: 64, borderRadius: 18, background: ICE, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={IC.bolt} size={40} color={BLUE} sw={2.2} /></div>
              <span style={{ flex: 1, fontFamily: FONT, fontWeight: 700, fontSize: 38, color: INK }}>Automatiza el proceso</span>
            </div>
            {[["Descarga", 30.0], ["Auditoría", 30.96]].map(([l, at]) => (
              <div key={l as string} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 16, opacity: f >= t(at as number) ? 1 : 0.3 }}>
                <div style={{ width: 46, height: 46, borderRadius: 23, background: f >= t(at as number) ? TURQ : "#ECEAF7", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${f >= t(at as number) ? bounce(f, t(at as number)) : 1})` }}>
                  {f >= t(at as number) && <Icon d={IC.check} size={28} color={NAVY} sw={3} />}
                </div>
                <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 34, color: INK }}>{l as string}</span>
              </div>
            ))}
          </Card>
        </div>
      )}
      {show(31.25, 35.35) && (
        <div style={{ opacity: out(35.35) }}>
          <Chip at={t(31.9)} d={IC.calendar} text="Programa" accent={BLUE} y={470} />
          <Chip at={t(33.1)} d={IC.user} text="Da de alta tu cuenta" accent={BLUE} y={580} />
          <Chip at={t(34.6)} d={IC.repeat} text="Todo automático" accent={TURQ} y={690} />
        </div>
      )}
      {show(44.7, 48.8) && (
        <div style={{ opacity: out(48.8) }}>
          <Chip at={t(45.9)} d={IC.clock} text="Antes de que te caiga el SAT" accent={RED} y={470} />
          <Chip at={t(48.2)} d={IC.check} text="Haz la corrección" accent={TURQ} y={580} />
        </div>
      )}
      {show(48.75, 51.6) && (
        <div style={{ opacity: out(51.6) }}>
          <Chip at={t(49.8)} d={IC.shield} text="Blinda tu operación" accent={TURQ} y={470} />
        </div>
      )}
    </>
  );
};

/* ================= brand bug on the A-roll ================= */
// y 300–370: below the Reels top UI (14 %) and inside the 4:5 crop.
const LogoBug: React.FC = () => {
  const f = useCurrentFrame();
  const inInsert = INSERTS.some(({ from, to }) => f >= t(from) - 2 && f < t(to) + TR);
  const o = interpolate(f, [6, 18], [0, 1], clamp) * (inInsert ? 0 : 1);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ background: "rgba(255,255,255,.95)", borderRadius: 999, padding: "12px 28px", boxShadow: "0 10px 26px rgba(10,8,60,.2)" }}>
        <Img src={staticFile("brand/fispal-logo.png")} style={{ height: 48, display: "block" }} />
      </div>
    </div>
  );
};

/* ================= subtitles ================= */
type Word = [string, number];
const WORDS: Word[] = [
  ["¿Estás", 0.0], ["*preocupado", 0.44], ["si", 1.18], ["el", 1.4], ["*SAT", 1.76], ["y", 1.92], ["tú", 2.22], ["tienen", 2.56], ["la", 3.0], ["*misma", 3.24], ["*información", 3.44], ["de", 3.98], ["*CFDI?", 4.14],
  ["Esa", 4.76], ["es", 4.98], ["una", 5.16], ["*preocupación", 5.4], ["que", 5.96], ["todas", 6.38], ["las", 6.5], ["*empresas", 6.82], ["y", 7.08], ["*personas", 7.26], ["*físicas", 7.6], ["de", 7.96], ["México", 8.08], ["tienen,", 8.4],
  ["porque", 8.86], ["hoy", 9.2], ["día", 9.42], ["el", 9.56], ["SAT", 9.76], ["tiene", 10.06], ["ya", 10.34], ["*todo", 10.6], ["en", 10.7], ["el", 10.82], ["*buzón", 10.94], ["*tributario.", 11.14],
  ["Cuando", 11.8], ["va", 12.1], ["a", 12.34], ["tu", 12.46], ["*empresa,", 12.54], ["seguramente", 13.4], ["es", 13.92], ["porque", 14.14], ["ya", 14.28], ["*detectó", 14.58], ["alguna", 15.28], ["operación", 15.62],
  ["donde", 16.44], ["el", 16.68], ["*proveedor", 16.94], ["estaba", 17.26], ["en", 17.48], ["las", 17.58], ["*listas", 17.72], ["*negras", 17.98], ["o", 18.46], ["tu", 18.66], ["*cliente", 18.84], ["estaba", 19.28], ["en", 19.4], ["las", 19.52], ["listas", 19.64], ["negras,", 19.92],
  ["o", 20.42], ["tu", 20.84], ["*declaración", 21.1], ["*no", 21.98], ["*cuadra", 22.36], ["contra", 22.78], ["lo", 23.04], ["que", 23.22], ["el", 23.28], ["SAT", 23.38], ["tiene.", 23.54],
  ["*fispal.mx", 23.84], ["es", 25.4], ["nuestra", 25.64], ["plataforma", 25.96], ["que", 26.58], ["te", 26.9], ["permitirá", 27.26], ["*automatizar", 27.94], ["el", 28.78], ["proceso", 29.12], ["de", 29.56], ["*descarga", 30.0], ["y", 30.58], ["de", 30.76], ["*auditoría.", 30.96],
  ["Tú", 31.38], ["vas", 31.52], ["a", 31.72], ["*programar,", 31.92], ["vas", 32.54], ["a", 32.76], ["dar", 32.84], ["de", 33.0], ["*alta", 33.1], ["una", 33.24], ["cuenta", 33.5], ["y", 33.78], ["de", 34.06], ["manera", 34.26], ["*automática", 34.6],
  ["*Fispal", 35.4], ["va", 35.98], ["a", 36.14], ["estar", 36.2], ["*bajando", 36.32], ["por", 36.72], ["ti", 36.9], ["todos", 37.2], ["los", 37.5], ["*CFDIs,", 37.78],
  ["y", 38.3], ["los", 38.64], ["vas", 38.9], ["a", 39.12], ["poder", 39.26], ["*cruzar", 39.52], ["contra", 40.22], ["lo", 40.52], ["que", 40.72], ["tienes", 40.86], ["en", 41.02], ["tu", 41.22], ["*contabilidad,", 41.4],
  ["ya", 42.14], ["sea", 42.26], ["por", 42.6], ["un", 42.84], ["*Excel", 43.08], ["o", 43.34], ["incluso", 43.72], ["por", 44.3], ["*APIs.", 44.64],
  ["Y", 44.88], ["de", 45.06], ["esta", 45.22], ["manera,", 45.32], ["*antes", 45.94], ["de", 46.34], ["que", 46.54], ["te", 46.66], ["caiga", 46.8], ["el", 47.0], ["SAT,", 47.22], ["podrás", 47.6], ["hacer", 47.82], ["alguna", 48.06], ["*corrección.", 48.28],
  ["¿Qué", 48.84], ["esperas", 49.24], ["para", 49.62], ["*blindar", 49.84], ["tu", 50.18], ["operación", 50.26], ["con", 50.92], ["*Fispal,", 51.18],
  ["una", 51.9], ["de", 51.98], ["las", 52.06], ["plataformas", 52.26], ["del", 52.82], ["*ecosistema", 52.94], ["*Detecno?", 53.48],
];

// Pages: break on punctuation or when the page gets too long for two lines.
const PAGES: { words: Word[]; start: number; end: number }[] = (() => {
  const pages: Word[][] = [];
  let cur: Word[] = [];
  let len = 0;
  for (const w of WORDS) {
    const txt = w[0].replace("*", "");
    const last = cur.length ? cur[cur.length - 1][0].replace("*", "") : "";
    const weak = /^(a|o|y|que|de|la|el|los|un|una|te|le|tu|en|se|si|al|del|por)$/i.test(last);
    if (cur.length && len + txt.length + 1 > (weak ? 52 : 44)) {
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
    end: i + 1 < pages.length ? pages[i + 1][0][1] - 0.12 : VOICE_END + 0.6,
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
    // bottom edge at y = 1300: a little lower than #4, as the user asked (still clear of the Reels caption/CTA)
    <div style={{ position: "absolute", left: 80, right: 80, bottom: 1920 - 1300, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${y}px)` }}>
      <div style={{ background: "rgba(40,15,146,.93)", borderRadius: 24, padding: "16px 30px 18px", maxWidth: 920, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 44, lineHeight: 1.28, color: "#fff", boxShadow: "0 14px 34px rgba(10,8,60,.3)", border: "1px solid rgba(255,255,255,.08)" }}>
        {page.words.map(([w, at], i) => {
          const key = w.startsWith("*");
          const on = sec >= at - 0.08;
          const pop = key && on ? spring({ frame: f - t(at - 0.08), fps: 30, config: { damping: 9, stiffness: 180 } }) : 1;
          return (
            <React.Fragment key={i}>
              {i ? " " : ""}
              <span style={{ display: "inline-block", color: key && on ? TURQ : "#fff", fontWeight: key ? 700 : 600, opacity: on ? 1 : 0.4, transform: `scale(${0.8 + 0.2 * pop})` }}>{key ? w.slice(1) : w}</span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/* ================= sound ================= */
const WHOOSHES = INSERTS.filter((i) => !INSERTS.some((j) => Math.abs(j.to - i.from) < 0.01)).map((i) => i.from);
const POPS = [0.4, 4.1, 5.4, 6.82, 7.6, 10.8, 14.5, 16.9, 17.9, 18.8, 19.85, 22.2, 24.45, 27.3, 30.0, 30.96, 31.9, 33.1, 34.6, 37.2, 43.0, 44.3, 45.9, 48.2, 49.8, 54.0];

const Sound: React.FC = () => (
  <>
    <Audio src={staticFile("music/fispal3.wav")} volume={(f) => interpolate(f, [0, 10, t(VOICE_END), t(VOICE_END) + 10, FISPAL3_DURATION - 30, FISPAL3_DURATION], [0, 0.2, 0.2, 0.38, 0.38, 0], clamp)} />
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
  </AbsoluteFill>
);

/* ================= composition ================= */
export const Fispal3Video: React.FC<{ showSafeZone?: boolean }> = ({ showSafeZone = false }) => {
  const [handle] = useState(() => delayRender("Loading fonts"));
  useEffect(() => {
    fontsLoaded.then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <ARollWithWhips />
      <Overlays />
      <LogoBug />
      {INSERTS.map((i) => (
        <Insert key={i.from} {...i} />
      ))}
      <Subtitles />
      <Sound />
      {showSafeZone && <SafeZone />}
    </AbsoluteFill>
  );
};
