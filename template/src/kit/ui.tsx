import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { look, V } from "../timeline";
import { k, kick, linear, out, pop } from "./anim";
import { display, text } from "./fonts";

/** Full-frame 1080x1920 drawing surface */
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{children}</svg>;

/** Camera: zoom towards a point, with optional shake in px */
export const Camera: React.FC<{ zoom?: number; at?: [number, number]; shake?: number; children: React.ReactNode }> = ({ zoom = 1, at = [540, 960], shake = 0, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ scale: String(zoom), transformOrigin: `${at[0]}px ${at[1]}px`, translate: `${Math.sin(f * 2.9) * shake}px ${Math.cos(f * 3.7) * shake}px` }}>{children}</AbsoluteFill>;
};

/** Big words, each popping in on its own frame. Keep titles to 2-4 words */
export const Title: React.FC<{ words: { t: string; at: number; c?: string }[]; y: number; size?: number; out?: number }> = ({ words, y, size = 140, out: end = 1e6 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.24, opacity: k(f, [end, end + 6], [1, 0]) }}>
      {words.map((w, i) => { const p = pop(f, w.at); return <span key={i} style={{ fontFamily: display, fontWeight: 800, fontSize: size, lineHeight: 1.08, color: w.c ?? "#fff", WebkitTextStroke: `${size * 0.12}px ${look.ink}`, paintOrder: "stroke fill", strokeLinejoin: "round", scale: String(p), rotate: `${(1 - p) * (i % 2 ? 12 : -12)}deg`, display: "inline-block" }}>{w.t}</span>; })}
    </div>
  );
};

/** One number the story turns on (sales, bookings, balance). `hit` gives it a punch on that frame */
export const Stat: React.FC<{ y: number; label: string; value: string; color: string; at: number; hit?: number; o?: number }> = ({ y, label, value, color, at, hit = 1e6, o = 1 }) => {
  const f = useCurrentFrame(), p = pop(f, at, 13);
  return (
    <div style={{ position: "absolute", left: 80, width: 920, top: y, height: 156, borderRadius: 36, background: `${look.dark}EE`, border: `5px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 44px", boxSizing: "border-box", scale: String(p * (1 + kick(f, hit, 0.15, 6))), translate: `0 ${(1 - p) * -60}px`, opacity: o, fontFamily: display }}>
      <span style={{ color: "#E6EEF5", fontSize: 62, fontWeight: 700 }}>{label}</span><span style={{ color, fontSize: 108, fontWeight: 800, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{value}</span>
    </div>
  );
};

/** Confetti from both sides at `at`; it drops dead at `dead`. Give the centre of every face: pieces fade out there so nothing crosses it */
export const Burst: React.FC<{ f: number; at: number; dead?: number; colors: string[]; faces: [number, number][]; n?: number }> = ({ f, at, dead = 1e6, colors, faces, n = 64 }) => {
  const t = (f - at) / 30, d = Math.max(0, (f - dead) / 30); if (t < 0) return null;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const r = (s: string) => random(`${s}${i}`), side = i % 2 ? 1 : -1, q = (1 - Math.exp(-2.2 * t)) / 2.2;
        const x = 540 + side * 560 - side * (120 + r("x") * 900) * q * 1.35 + Math.sin(t * 5 + i) * 18, y = 1560 - (1500 + r("y") * 1750) * q + (150 + r("g") * 130) * t + 2600 * d * d;
        const clear = k(Math.min(9, ...faces.map((p) => Math.hypot((x - p[0]) / 200, (y - p[1]) / 250))), [0.95, 1.2], [0, 1], linear);
        return <g key={i} opacity={clear} transform={`translate(${x} ${y}) rotate(${r("a") * 360 + t * 260 * side}) scale(1 ${0.35 + 0.65 * Math.abs(Math.cos(t * 6 + i))})`}>{i % 4 ? <rect x={-14} y={-9} width={26 + r("w") * 14} height={18} rx={3} fill={colors[i % colors.length]} /> : <circle r={13} fill={colors[i % colors.length]} />}</g>;
      })}
    </g>
  );
};

/** Slow light rays behind a character for a happy beat */
export const Rays: React.FC<{ f: number; x: number; y: number; color: string; o: number }> = ({ f, x, y, color, o }) => (
  <g transform={`translate(${x} ${y}) rotate(${f * 0.9})`} opacity={o}>{Array.from({ length: 12 }).map((_, i) => <path key={i} d="M0 0L-120 -1400L120 -1400Z" transform={`rotate(${i * 30})`} fill={color} />)}</g>
);

/** product.logo is a file in public/. Without one, a plain letter tile stands in */
export const Logo: React.FC<{ size: number }> = ({ size }) => V.product.logo
  ? <Img src={staticFile(V.product.logo)} style={{ width: size, height: size, objectFit: "contain", display: "block" }} />
  : <div style={{ width: size, height: size, borderRadius: size * 0.24, background: look.primary, color: "#fff", fontFamily: display, fontWeight: 800, fontSize: size * 0.6, lineHeight: `${size}px`, textAlign: "center" }}>{V.product.name[0]}</div>;

/** Last scene: logo on the first line, call to action on the mark "cta" */
export const EndCard: React.FC<{ cta: number }> = ({ cta }) => {
  const f = useCurrentFrame(), n = V.product.name.length;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 42%, ${look.primary} 0%, ${look.dark} 78%)`, alignItems: "center" }}>
      <Svg>{[0, 1, 2, 3].map((i) => <circle key={i} cx={540} cy={680} r={210 + i * 130 + f * 1.4} fill="none" stroke="#fff" strokeOpacity={0.12 - i * 0.025} strokeWidth={4} />)}</Svg>
      <div style={{ position: "absolute", top: 520, scale: String(pop(f, 0, 12)), borderRadius: 72, boxShadow: "0 26px 60px rgba(0,0,0,.35)" }}><Logo size={300} /></div>
      <div style={{ position: "absolute", top: 880, width: 1000, textAlign: "center", fontFamily: display, fontWeight: 800, fontSize: Math.min(136, 1500 / n), lineHeight: 1.1, color: "#fff", opacity: k(f, [10, 22], [0, 1]), translate: `0 ${k(f, [10, 26], [40, 0], out)}px` }}>{V.product.name}</div>
      <div style={{ position: "absolute", top: 1086, padding: "24px 56px", borderRadius: 40, background: look.accent, color: look.ink, fontFamily: display, fontWeight: 800, fontSize: Math.min(84, 1500 / V.product.cta.length), lineHeight: 1.1, whiteSpace: "nowrap", scale: String(pop(f, cta, 13, 130)) }}>{V.product.cta}</div>
      <div style={{ position: "absolute", top: 1270, fontFamily: text, fontWeight: 600, fontSize: 54, color: "#fff", opacity: k(f, [cta + 16, cta + 28], [0, 0.92]) }}>{V.product.url}</div>
      <svg width={120} height={120} viewBox="0 0 120 120" style={{ position: "absolute", top: 1390, translate: `0 ${Math.sin(f / 6) * 14}px`, opacity: k(f, [cta + 16, cta + 28], [0, 1]) }}><path d="M60 14V98M24 64L60 100L96 64" stroke={look.accent} strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </AbsoluteFill>
  );
};
