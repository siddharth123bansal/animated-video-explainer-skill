import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { type Act, type Cam, type Card, type Demo, type DemoStep, look, scene, V } from "../timeline";
import { k, out, pop, smooth } from "./anim";
import { display, text } from "./fonts";
import { Logo, Svg } from "./ui";

/**
 * The product demo. Fully driven by the "demo" scene in video.json: real screens, one pointer, one card per step.
 * Names like "save" are boxes measured by capture/capture.mjs; audio/plan.py turns them into page pixels.
 */
const W = 1000, H = 1060, TOP = 494, PAN = 27;
const fit = (w: number): Cam => [w / 2, (H / 2) * (w / W), W / w];

const Shot: React.FC<{ d: Demo; src?: string; w: number; cam: Cam; o?: number; children?: React.ReactNode }> = ({ d, src, w, cam: [x, y, z], o = 1, children }) => (
  <div style={{ position: "absolute", left: W / 2 - x * z, top: H / 2 - y * z, width: w * z, opacity: o }}>{src && <Img src={staticFile(d.screens[src].src)} style={{ width: "100%", display: "block" }} />}<div style={{ position: "absolute", inset: 0, zoom: z }}>{children}</div></div>
);
const Ring: React.FC<{ b: number[]; at: number; end: number; c: string }> = ({ b: [x, y, w, h], at, end, c }) => { const f = useCurrentFrame(), p = pop(f, at, 16, 120); return f < at || f > end + 8 ? null : <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 9, border: `3px solid ${c}`, background: `${c}26`, scale: String(1.12 - 0.12 * p), opacity: Math.min(1, p * 1.4) * k(f, [end, end + 8], [1, 0]) }} />; };
const Delta: React.FC<{ x: number; y: number; at: number; t: string; c: string }> = ({ x, y, at, t, c }) => { const f = useCurrentFrame(), p = pop(f, at, 12); return f < at ? null : <div style={{ position: "absolute", left: x, top: y - p * 6, padding: "3px 11px", borderRadius: 99, background: c, color: "#fff", fontFamily: display, fontWeight: 800, fontSize: 19, lineHeight: 1.35, whiteSpace: "nowrap", scale: String(p), transformOrigin: "0 50%" }}>{t}</div>; };
const Pointer: React.FC<{ keys: [number, number, number][]; clicks: number[]; z: number; from: number; to: number }> = ({ keys, clicks, z, from, to }) => {
  const f = useCurrentFrame(); if (f < from || f > to || keys.length < 2) return null;
  const t = keys.map((v) => v[0]), s = 1 / z, c = clicks.filter((v) => f >= v).pop(), r = c === undefined ? 1 : k(f, [c, c + 18], [0, 1], out), d = Math.min(1, ...clicks.map((v) => k(f, [v - 4, v, v + 6], [1, 0.78, 1])));
  return <div style={{ position: "absolute", left: k(f, t, keys.map((v) => v[1])), top: k(f, t, keys.map((v) => v[2])), width: 0, height: 0, opacity: k(f, [from, from + 8, to - 8, to], [0, 1, 1, 0]) }}>{r < 1 && <div style={{ position: "absolute", left: -62 * s, top: -62 * s, width: 124 * s, height: 124 * s, boxSizing: "border-box", borderRadius: 999, border: `${8 * s}px solid ${look.primary}`, background: `${look.primary}33`, scale: String(0.25 + r * 0.9), opacity: 1 - r }} />}<svg viewBox="0 0 24 24" width={78 * s} height={78 * s} style={{ position: "absolute", left: -13 * s, top: -7 * s, scale: String(d), transformOrigin: "17% 8%", filter: `drop-shadow(0 ${5 * s}px ${6 * s}px rgba(0,0,0,.35))` }}><path d="M4 2L20 12L12.5 13.2L9 20.5Z" fill="#111A2C" stroke="#fff" strokeWidth={1.8} strokeLinejoin="round" /></svg></div>;
};
const CardView: React.FC<{ c: Card; at: number; end: number; flip: number }> = ({ c, at, end, flip }) => {
  const f = useCurrentFrame(); if (f < at || f > end) return null;
  const p = pop(f, at, 17, 110), col = c.color ?? look.primary, step = c.kind === "step", big = c.kind === "change", b = f >= flip && big ? 1 + 0.14 * Math.exp(-(f - flip) / 7) : 1, size = (n: number, s = "") => Math.min(n, 1500 / Math.max(1, s.length));
  return (
    <div style={{ position: "absolute", left: 76, right: 76, top: step ? 1352 : 1300, height: step ? 176 : 236, borderRadius: 42, background: "#fff", boxShadow: "0 28px 60px rgba(3,12,34,.45)", borderLeft: `20px solid ${col}`, boxSizing: "border-box", translate: `0 ${(1 - p) * 120}px`, opacity: Math.min(k(f, [at, at + 6], [0, 1]), k(f, [end - 8, end], [1, 0])), fontFamily: display, padding: step ? "0 36px" : "24px 40px", display: step ? "flex" : "block", alignItems: "center", gap: 32 }}>
      {step ? <><div style={{ width: 106, height: 106, borderRadius: 99, background: col, color: "#fff", fontSize: 66, fontWeight: 800, lineHeight: "106px", textAlign: "center", flexShrink: 0 }}>{c.n}</div><div style={{ fontSize: size(74, c.text), fontWeight: 800, color: look.ink, lineHeight: 1.1 }}>{c.text}</div></>
        : <><div style={{ fontSize: size(48, c.label), fontWeight: 700, color: "#5B6573", lineHeight: 1.2, whiteSpace: "nowrap" }}>{c.label}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 22, fontSize: 92, fontWeight: 800, lineHeight: 1.25, whiteSpace: "nowrap" }}>
            {big && <><span style={{ color: "#8A95A3", fontSize: 70, textDecoration: f >= flip ? "line-through" : "none", textDecorationThickness: 7 }}>{c.from}</span><svg width={70} height={50} viewBox="0 0 70 50" opacity={k(f, [flip - 8, flip], [0.25, 1])}><path d="M4 25H58M40 7L60 25L40 43" stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></>}
            <span style={{ color: col, scale: String(b), transformOrigin: "0 60%", opacity: big ? k(f, [flip - 1, flip + 3], [0, 1]) : 1 }}>{c.to}</span></div></>}
    </div>
  );
};
const Chip: React.FC<{ t: string; at: number; n: number }> = ({ t, at, n }) => {
  const f = useCurrentFrame(), on = f >= at, p = pop(f, at, 13, 130), w = (1000 - (n - 1) * 32) / n;
  return <div style={{ width: w, height: 112, borderRadius: 30, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, background: on ? look.good : "rgba(255,255,255,.13)", border: `4px solid ${on ? "#ffffffAA" : "rgba(255,255,255,.3)"}`, color: "#fff", fontFamily: display, fontWeight: 800, fontSize: Math.min(56, (w - 104) / (t.length * 0.66)), boxSizing: "border-box", scale: String(on ? 1 + 0.1 * Math.sin(Math.min(1, p) * Math.PI) : 1) }}>{t}{on && <svg width={46} height={46} viewBox="0 0 50 50"><path d="M8 27L20 39L42 12" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k(f, [at, at + 12], [0, 1])} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}</div>;
};

/** Steps that share a page: the camera pans between them. A step with "enter": true starts a new page, which slides in */
const Page: React.FC<{ d: Demo; steps: DemoStep[]; until: number }> = ({ d, steps, until }) => {
  const f = useCurrentFrame(), first = steps[0], w = d.screens[first.screen!].w, acts = steps.flatMap((s) => s.acts), endOf = (a: Act) => steps.find((s) => s.acts.includes(a))!.end;
  const at: number[] = [], cams: Cam[] = [];
  steps.forEach((s, i) => { const c: Cam[] = Array.isArray(s.cam?.[0]) ? (s.cam as Cam[]) : [(s.cam as Cam | undefined) ?? fit(w)], t0 = i ? s.f + PAN : s.f; if (i) { at.push(s.f); cams.push(cams[cams.length - 1]); } at.push(t0); cams.push(c[0]); at.push(Math.max(t0 + 1, s.end)); cams.push(c[c.length - 1]); });
  for (let i = 1; i < at.length; i++) if (at[i] <= at[i - 1]) at[i] = at[i - 1] + 0.5;
  const cam = [0, 1, 2].map((i) => k(f, at, cams.map((c) => c[i]), smooth)) as Cam;
  const shots: [number, string, number][] = [[-1, first.screen!, 0]];
  steps.slice(1).forEach((s) => s.screen && shots.push([s.f + 8, s.screen, 9]));
  acts.forEach((a) => { if (a.screen) shots.push([a.f + (a.click ? 2 : 0), a.screen, 4]); a.typed?.forEach((t, i) => shots.push([a.f + i * 8, t, 1])); });
  shots.sort((a, b) => a[0] - b[0]);
  const now = shots.reduce((n, s, i) => (f >= s[0] ? i : n), 0), moves = acts.filter((a) => a.click || a.point), keys: [number, number, number][] = [];
  moves.forEach((a, i) => { const [x, y] = (a.click ?? a.point)!, t = a.f - 3; if (!i) keys.push([t - 32, x + 380 / cam[2], y + 520 / cam[2]]); keys.push([Math.max(t, (keys[keys.length - 1]?.[0] ?? -99) + 1), x, y], [t + 9, x, y]); });
  keys.push([(keys[keys.length - 1]?.[0] ?? 0) + 16, (keys[keys.length - 1]?.[1] ?? 0) + 70 / cam[2], (keys[keys.length - 1]?.[2] ?? 0) + 110 / cam[2]]);   // steps aside so the result can be read
  return <>
    {shots.map(([s, src, fade], i) => (i === now || i === now - 1) && <Shot key={i} d={d} src={src} w={d.screens[src].w} cam={cam} o={i === now && fade ? k(f, [s, s + fade], [0, 1]) : 1} />)}
    <Shot d={d} w={w} cam={cam}>
      {acts.map((a, i) => <React.Fragment key={i}>{a.ring && <Ring b={a.ring} at={a.f + 4} end={endOf(a)} c={a.color ?? look.good} />}{a.delta && <Delta x={a.delta.x} y={a.delta.y} t={a.delta.text} at={a.f + 6} c={a.color ?? look.good} />}</React.Fragment>)}
      {moves.length > 0 && <Pointer keys={keys} clicks={acts.filter((a) => a.click).map((a) => a.f)} z={cam[2]} from={keys[0][0]} to={Math.min(until, keys[keys.length - 1][0] + 30)} />}
    </Shot></>;
};

export const AppDemo: React.FC<{ id: string }> = ({ id }) => {
  const f = useCurrentFrame(), T = scene(id), d = T.demo!, steps = T.steps!, last = steps[steps.length - 1], gather = last.gather ? last : undefined;
  const pages: DemoStep[][] = []; steps.filter((s) => !s.gather).forEach((s, i) => (i === 0 || s.enter ? pages.push([s]) : pages[pages.length - 1].push(s)));
  const g = gather ? k(f, [gather.f, gather.f + 20], [0, 1], out) : 0, rise = pop(f, 2, 18, 80), chipAt = (i: number) => steps.flatMap((s) => s.acts).find((a) => a.chip === i)?.f ?? 1e6;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${look.primary} 0%, ${look.dark} 100%)`, overflow: "hidden" }}>
      <Svg>{Array.from({ length: 7 }).map((_, i) => <circle key={i} cx={540} cy={1000} r={260 + i * 150 + ((f * 0.8) % 150)} fill="none" stroke="#fff" strokeOpacity={0.055} strokeWidth={4} />)}</Svg>
      <div style={{ position: "absolute", top: 164, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 28, scale: String(pop(f, 6, 15, 110)), fontFamily: display, fontWeight: 800, fontSize: Math.min(124, 1300 / (d.heading.word.length + 3)), color: "#fff", lineHeight: 1.1 }}>{d.heading.num && <span style={{ color: look.accent }}>{d.heading.num}</span>}<span>{d.heading.word}</span>{d.heading.arrow && <svg width={140} height={76} viewBox="0 0 150 80"><path d="M8 40H134M98 8L138 40L98 72" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k(f, [20, 44], [0, 1])} stroke={look.accent} strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}</div>
      <div style={{ position: "absolute", top: 334, left: 40, width: 1000, display: "flex", justifyContent: "space-between", opacity: k(f, [14, 24], [0, 1]) }}>{d.chips.map((t, i) => <Chip key={t} t={t} at={chipAt(i)} n={d.chips.length} />)}</div>
      <div style={{ position: "absolute", left: 40, top: TOP, width: W, height: H + 74, borderRadius: 38, overflow: "hidden", background: "#fff", boxShadow: "0 40px 90px rgba(2,10,30,.5)", translate: `0 ${(1 - rise) * 1300}px`, scale: String(1 - g * 0.25), opacity: 1 - g }}>
        <div style={{ height: 74, background: "#14191F", display: "flex", alignItems: "center", gap: 18, padding: "0 28px", color: "#F1F4F8", fontFamily: text, fontWeight: 600, fontSize: 32 }}><div style={{ display: "flex", gap: 13, marginRight: 14 }}>{["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 23, height: 23, borderRadius: 99, background: c }} />)}</div><Logo size={44} />{V.product.name}<span style={{ marginLeft: "auto", fontSize: 25, fontWeight: 500, color: "#9AA5B4" }}>{d.note ?? "Demo data"}</span></div>
        <div style={{ position: "relative", width: W, height: H, overflow: "hidden", background: "#F3F4F6" }}>
          {pages.map((p, i) => { const a = p[0].f, b = pages[i + 1]?.[0].f ?? gather?.f ?? 1e6; return f >= a - 4 && f < b + 20 ? <div key={i} style={{ position: "absolute", inset: 0, background: "#F3F4F6", translate: i ? `${k(f, [a - 4, a + 14], [W, 0], out)}px 0` : undefined }}><Page d={d} steps={p} until={b} /></div> : null; })}
        </div>
      </div>
      {steps.flatMap((s) => { const cs: [Card, number][] = [...(s.card ? [[s.card, s.f + 9] as [Card, number]] : []), ...s.acts.filter((a) => a.card).map((a) => [a.card!, a.f + 10] as [Card, number])], flip = s.acts.find((a) => a.flip || a.chip !== undefined)?.f ?? s.f; return cs.map(([c, at], i) => <CardView key={`${s.id}${i}`} c={c} at={at} end={cs[i + 1] ? cs[i + 1][1] - 1 : s.end + 5} flip={flip} />); })}
      {gather && g > 0 && <>{gather.gather!.map(({ screen, cam: [x, y, z] }, i) => { const p = pop(f, gather.f + 4 + i * 5, 16, 110); return <div key={i} style={{ position: "absolute", left: i % 2 ? 552 : 40, top: i < 2 ? 512 : 1106, width: 488, height: 562, borderRadius: 32, overflow: "hidden", background: "#F3F4F6", boxShadow: "0 24px 50px rgba(2,10,30,.5)", scale: String(p), rotate: `${(1 - p) * (i % 2 ? 8 : -8)}deg` }}><Img src={staticFile(d.screens[screen].src)} style={{ position: "absolute", width: d.screens[screen].w * z, left: 244 - x * z, top: 281 - y * z }} /></div>; })}
        <div style={{ position: "absolute", left: 415, top: 965, scale: String(pop(f, gather.f + 24, 13, 120)), borderRadius: 60, boxShadow: "0 24px 60px rgba(2,10,30,.6)" }}><Logo size={250} /></div></>}
    </AbsoluteFill>
  );
};
