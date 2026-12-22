import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { blink, k, pop } from "../kit/anim";
import { Character, Phone, swing } from "../kit/Character";
import { Gloom, Plant, Sunbeam, Wall, Window } from "../kit/Room";
import { Camera, Svg, Title } from "../kit/ui";
import { cast, look, mark, scene, setColors, talk } from "../timeline";

/** EXAMPLE of a problem scene: one picture that shows the loss (empty chairs), one short title, a slow camera */
const T = scene("Problem"), c = setColors("salon"), title = mark(T, "title"), phone = mark(T, "phone");
const Chair: React.FC<{ x: number; y: number; s: number; at: number }> = ({ x, y, s, at }) => { const p = pop(useCurrentFrame(), at, 15, 120); return <g transform={`translate(${x} ${y}) scale(${s * p})`}><rect x={-14} y={-60} width={28} height={110} fill="#5B6672" /><ellipse cy={56} rx={78} ry={18} fill="#3E4752" /><rect x={-92} y={-96} width={184} height={46} rx={20} fill={look.primary} /><rect x={-78} y={-290} width={156} height={200} rx={34} fill={look.primary} /><rect x={-60} y={-272} width={120} height={164} rx={24} fill="#fff" opacity={0.16} /><path d="M-104 -96V-150M104 -96V-150" stroke="#3E4752" strokeWidth={20} strokeLinecap="round" /></g>; };

export const Problem: React.FC = () => {
  const f = useCurrentFrame(), m = talk(T, "owner", f), lift = k(f, [phone - 4, phone + 14], [0, 1]), R = swing(1, [165, 330], [250, 120], lift);
  return (
    <AbsoluteFill style={{ background: look.dark }}>
      <Camera zoom={1.04 + 0.07 * k(f, [0, T.len], [0, 1], (t) => t)} at={[540, 1100]}>
        <Svg>
          <Wall c={c}><Window c={c} x={690} y={680} w={290} h={360} /></Wall><Sunbeam c={c} x={690} y={680} f={f} o={0.25} /><Plant x={120} y={1236} f={f} s={1.2} pot={c.trim} />
          {[0, 1, 2, 3].map((i) => <Chair key={i} x={170 + i * 250} y={1230} s={0.62} at={4 + i * 4} />)}
          <g transform="translate(540 1330) scale(1.1)"><Character look={cast("owner")} smile={-0.55} open={m * 0.6} worry={0.8} tired={0.6} eye={0.92 * blink(f, [24, 78, 130])} lookX={k(f, [0, 14, 30, phone, phone + 10], [-0.8, -0.8, 0.8, 0.2, 0.9])} lookY={lift * 0.5} tilt={3 + Math.sin(f / 26) * 2} headY={10} shrug={-10} breathe={Math.sin(f / 13)} handL={[-150, 400]} handR={R.hand} elbowR={R.elbow} itemR={lift > 0.1 ? <Phone back rot={-6} /> : undefined} /></g>
        </Svg>
      </Camera>
      <Gloom o={0.6} /><Title words={[{ t: "8", at: title - 8, c: look.accent }, { t: "empty", at: title - 4 }, { t: "chairs", at: title }]} y={200} size={150} />
    </AbsoluteFill>
  );
};
