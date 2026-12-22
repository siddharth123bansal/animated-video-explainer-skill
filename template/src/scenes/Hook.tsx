import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { blink, k, kick, linear, mix, out, pop } from "../kit/anim";
import { Character, type P, swing } from "../kit/Character";
import { Counter, Gloom, Lamp, Shelf, Wall } from "../kit/Room";
import { Burst, Camera, Rays, Stat, Svg } from "../kit/ui";
import { cast, look, mark, scene, setColors, talk } from "../timeline";

/**
 * EXAMPLE of an opening: joy, one question, shock, all within the first five seconds.
 * Copy the technique (marks drive everything, one value 0..1 per emotion, swing() for arms), never the story.
 */
const T = scene("Hook"), c = setColors("salon"), burst = mark(T, "burst"), ask = mark(T, "ask"), hit = mark(T, "hit"), sink = mark(T, "sink");

export const Hook: React.FC = () => {
  const f = useCurrentFrame(), m = talk(T, "owner", f), hm = talk(T, "helper", f);
  const joy = k(f, [hit, hit + 2], [1, 0], linear), stun = 1 - joy, sad = k(f, [sink, sink + 18], [0, 1]), turn = k(f, [ask, ask + 10], [0, 1]) * joy;
  const cheer = k(f, [burst - 7, burst + 1], [0, 1], out) * k(f, [ask - 3, ask + 10], [1, 0]), hop = Math.abs(Math.sin(f * 0.27)) * (8 + 24 * cheer) * joy * (1 - turn);
  const beat = Math.sin(f * 0.42), wave = Math.sin(f * 0.55) * 15, busy = joy * (1 - turn), shrug = cheer * 14 + stun * 16 * (1 - sad) - sad * 12;
  const lowL: P = [-150 - busy * (26 + beat * 22), 262 - busy * (44 + beat * 34) + sad * 40], lowR: P = [150 + busy * (26 - beat * 22), 262 - busy * (44 - beat * 34) + sad * 40];
  const L = swing(-1, lowL, [-285, -230 + wave], cheer, shrug), R = swing(1, lowR, [285, -230 - wave], cheer, shrug);
  const zoom = 1.12 - 0.1 * k(f, [0, 9], [0, 1], out) + 0.04 * k(f, [0, hit], [0, 1], linear) + (f >= hit ? 0.2 * pop(f, hit, 14, 260) : 0) - 0.1 * sad;
  const helperIn = pop(f, ask - 2, 16, 140) * k(f, [hit + 4, hit + 16], [1, 0]);
  return (
    <AbsoluteFill style={{ background: look.dark }}>
      <Camera zoom={zoom} at={[540, 1000]} shake={f >= hit && f < hit + 16 ? (16 - (f - hit)) * 1.6 : 0}>
        <Svg>
          <Wall c={c}>
            <rect x={150} y={600} width={780} height={560} rx={40} fill={c.trim} /><rect x={176} y={626} width={728} height={508} rx={26} fill={c.sky} /><path d="M240 1090L520 640M330 1110L600 660" stroke="#fff" strokeWidth={26} strokeOpacity={0.35} />
            <Shelf c={c} x={-40} y={940} w={150}>{[0, 1, 2].map((i) => <rect key={i} x={14 + i * 44} y={-96 - (i % 2) * 22} width={34} height={96 + (i % 2) * 22} rx={9} fill={[look.primary, look.accent, look.bad][i]} />)}</Shelf>
          </Wall>
          <Lamp x={540} y={470} color={look.primary} glow={joy} />
          <rect x={-200} y={-200} width={1480} height={2320} fill={look.accent} opacity={0.55 * joy} />
          <Rays f={f} x={540} y={860} color={c.light} o={joy * k(f, [0, burst, burst + 5], [0.2, 0.3, 0.6], linear)} />
          <g transform={`translate(${1350 - 450 * helperIn} 1160) scale(.86)`}><Character look={cast("helper")} open={hm * 0.8} smile={-0.25} worry={0.8} eye={blink(f, [ask + 20])} lookX={-0.9} tilt={-6} headX={-8} shrug={16} handL={[-70, 210]} handR={[90, 330]} breathe={Math.sin(f / 11)} /></g>
          <g transform={`translate(${540 - 90 * helperIn} ${1110 - hop}) scale(1.2)`}>
            <Character look={cast("owner")} tilt={Math.sin(f * 0.27) * 5 * busy + turn * 6 + sad * 4} headY={sad * 22 - stun * 4} headX={turn * 10} shrug={shrug}
              smile={joy * mix(0.98, 0.5, turn) - stun * 0.3 - sad * 0.5} open={joy * (0.16 * (1 - turn) + m * 0.62) + stun * (1 - sad) * Math.max(m * 0.95, k(f, [hit, hit + 3, hit + 8], [0.9, 0.9, 0.35])) + sad * 0}
              eye={(joy * (1 - cheer * 0.12) + stun * k(f, [hit, hit + 4, sink, sink + 16], [1, 1.6, 1.4, 0.95])) * blink(f, [ask + 6, sink + 20])} lookX={turn * 0.95} lookY={sad * 0.6} browY={joy * (8 + m * 6) + stun * (24 - sad * 20)} worry={stun * 0.3 + sad * 0.6} tired={sad * 0.6} breathe={Math.sin(f / 12)}
              handL={L.hand} elbowL={L.elbow} handR={R.hand} elbowR={R.elbow} />
          </g>
          <Counter c={c} y={1470}><rect x={150} y={1392} width={300} height={64} rx={12} fill={look.paper} transform="rotate(-3 300 1424)" /><rect x={690} y={1330} width={210} height={124} rx={14} fill={look.dark} /><rect x={702} y={1342} width={186} height={96} rx={6} fill={look.primary} /></Counter>
          <Burst f={f} at={burst} dead={hit} colors={[look.primary, look.accent, "#fff", look.good]} faces={[[540 - 90 * helperIn, 860], [1350 - 450 * helperIn, 985]]} />
        </Svg>
      </Camera>
      <Stat y={180} label="Booked" value={String(Math.round(k(f, [2, burst + 3], [0, 20])))} color="#6BE3A8" at={-6} hit={burst + 2} o={1 - 0.45 * stun} />
      <Stat y={360} label="Came" value={f < hit ? "?" : "12"} color={f < hit ? look.accent : "#FF8A80"} at={ask + 2} hit={hit} />
      <AbsoluteFill style={{ background: look.bad, opacity: kick(f, hit, 0.4) }} /><Gloom o={stun * 0.85} />
    </AbsoluteFill>
  );
};
