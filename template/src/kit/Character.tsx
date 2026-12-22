import React, { useId } from "react";

/**
 * A 2D character rig, not a character. Every video designs its own cast in video.json ("cast") from the people who will watch it.
 * Origin = base of the neck. About 480 wide; the top of the head is near y = -375. Shoulders are at (+-178, 112); a hand reaches about 395 from there.
 * Good hand positions: resting [150, 430], talking [110, 250], holding a phone [250, 120] or [110, 200], arms up [285, -230].
 */
export type Look = {
  skin: string; shade: string; hair: string;   // colours as #RRGGBB
  hairStyle: "short" | "side" | "bun" | "long" | "bob" | "curly" | "bald" | "none";
  headwear?: "cap" | "turban" | "scarf"; headwearColor?: string;
  facialHair?: "moustache" | "beard" | "stubble"; glasses?: "round" | "square"; earrings?: string; greyTemples?: boolean;
  top: "shirt" | "tee" | "kurta" | "hoodie" | "blazer" | "apron"; topColor: string; topAccent: string; pattern?: "check" | "stripe"; sleeves?: "long" | "short";
  headWidth?: number; build?: number;
};
export type P = [number, number];
export type Pose = {
  tilt?: number; headX?: number; headY?: number; shrug?: number; breathe?: number;
  eye?: number; lookX?: number; lookY?: number; browY?: number; worry?: number; tired?: number; smile?: number; open?: number;
  handL?: P; handR?: P; elbowL?: P; elbowR?: P;
};

const L1 = 205, L2 = 190;
/** Two-bone arm. Of the two possible elbows it takes the natural one: outward and down */
export const ik = (side: 1 | -1, sx: number, sy: number, [hx, hy]: P) => {
  const dx = hx - sx, dy = hy - sy, d = Math.min(L1 + L2 - 1, Math.max(30, Math.hypot(dx, dy)));
  const a = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))), b = Math.atan2(dy, dx), at = (t: number) => ({ ex: sx + L1 * Math.cos(b + t), ey: sy + L1 * Math.sin(b + t) });
  const natural = (e: { ex: number; ey: number }) => side * e.ex + 0.7 * e.ey, one = at(a), two = at(-a), { ex, ey } = natural(one) > natural(two) ? one : two, f = Math.atan2(hy - ey, hx - ex);
  return { ex, ey, wx: ex + L2 * Math.cos(f), wy: ey + L2 * Math.sin(f) };
};
/** Arm travelling between two positions (t 0..1). Use it for every raise and lower: hand and elbow glide together, so the elbow never flips from one frame to the next */
export const swing = (side: 1 | -1, from: P, to: P, t: number, shrug = 0): { hand: P; elbow: P } => {
  const at = (h: P): P => { const e = ik(side, side * 178, 112 - shrug, h); return [e.ex, e.ey]; }, l = at(from), h = at(to), m = (a: P, b: P): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return { hand: m(from, to), elbow: m(l, h) };
};

const HairBack: React.FC<{ l: Look }> = ({ l }) => {
  if (l.headwear === "scarf") return <path d="M-138 -210C-150 -390 150 -390 138 -210C150 -90 170 0 196 70Q0 150 -196 70C-170 0 -150 -90 -138 -210Z" fill={l.headwearColor ?? l.topAccent} />;
  if (l.hairStyle === "long") return <path d="M-132 -220C-150 -390 150 -390 132 -220C146 -120 150 -40 168 36Q120 66 84 30L-84 30Q-120 66 -168 36C-150 -40 -146 -120 -132 -220Z" fill={l.hair} />;
  if (l.hairStyle === "bob") return <path d="M-134 -220C-150 -388 150 -388 134 -220C146 -150 146 -100 134 -58Q100 -40 78 -62L-78 -62Q-100 -40 -134 -58C-146 -100 -146 -150 -134 -220Z" fill={l.hair} />;
  if (l.hairStyle === "bun") return <g fill={l.hair}><circle cx={6} cy={-384} r={56} /><path d="M-122 -200C-140 -372 140 -372 122 -200L108 -150L-108 -150Z" /></g>;
  if (l.hairStyle === "curly") return <g fill={l.hair}>{[[-112, -190, 44], [-128, -250, 50], [-104, -314, 54], [-52, -360, 56], [8, -376, 58], [66, -356, 56], [110, -310, 54], [130, -248, 50], [114, -190, 44]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>;
  return null;
};
const HairFront: React.FC<{ l: Look; id: string }> = ({ l, id }) => {
  if (l.headwear === "scarf") { const c = l.headwearColor ?? l.topAccent; return <path fillRule="evenodd" d="M-132 -205C-140 -384 140 -384 132 -205C134 -120 96 -20 0 -8C-96 -20 -134 -120 -132 -205ZM-98 -196C-100 -120 -66 -46 0 -40C66 -46 100 -120 98 -196C96 -300 -96 -300 -98 -196Z" fill={c} />; }
  const hair = (() => {
    switch (l.hairStyle) {
      case "short": return <path d="M-116 -205C-140 -350 -60 -396 10 -390C94 -386 136 -330 116 -205L100 -262C62 -290 -52 -292 -98 -262Z" fill={l.hair} />;
      case "side": return <path d="M-116 -196C-136 -330 -70 -378 8 -374C96 -372 138 -312 116 -194C112 -236 104 -262 86 -284C40 -268 -22 -276 -54 -306C-70 -284 -104 -262 -116 -196Z" fill={l.hair} />;
      case "bun": case "long": return <path d="M-118 -186C-136 -350 -40 -372 0 -366C40 -372 136 -350 118 -186C112 -248 74 -300 4 -330C-66 -300 -108 -250 -118 -186Z" fill={l.hair} />;
      case "bob": return <path d="M-120 -176C-136 -348 -50 -374 0 -370C50 -374 136 -348 120 -176L104 -252Q0 -290 -104 -252Z" fill={l.hair} />;
      case "curly": return <g fill={l.hair}>{[[-84, -292, 34], [-40, -314, 36], [8, -320, 36], [54, -310, 36], [92, -286, 32]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>;
      case "bald": return <path d="M-118 -178C-140 -232 -124 -280 -98 -296C-104 -256 -98 -222 -102 -178ZM118 -178C140 -232 124 -280 98 -296C104 -256 98 -222 102 -178Z" fill={l.hair} />;
      default: return null;
    }
  })();
  const hat = l.headwearColor ?? l.topAccent;
  return <>{hair}
    {l.greyTemples && <path d="M-117 -196C-120 -228 -112 -252 -100 -268L-94 -222L-106 -188ZM117 -196C120 -228 112 -252 100 -268L94 -222L106 -188Z" fill="#8C8A93" />}
    {l.headwear === "cap" && <g><path d="M-126 -262C-134 -466 134 -466 126 -262Q0 -300 -126 -262Z" fill={hat} /><path d="M0 -412V-290M-62 -396Q-84 -350 -80 -284M62 -396Q84 -350 80 -284" stroke="#000" strokeOpacity=".12" strokeWidth={5} fill="none" /><path d="M-124 -272Q20 -318 188 -252Q196 -240 180 -240Q40 -278 -124 -254Z" fill={hat} /><path d="M-124 -272Q20 -318 188 -252Q196 -240 180 -240Q40 -278 -124 -254Z" fill="#000" opacity=".22" /></g>}
    {l.headwear === "turban" && <g><clipPath id={`${id}t`}><path d="M-132 -244C-168 -420 168 -420 132 -244C70 -300 -70 -300 -132 -244Z" /></clipPath><path d="M-132 -244C-168 -420 168 -420 132 -244C70 -300 -70 -300 -132 -244Z" fill={hat} /><path clipPath={`url(#${id}t)`} d="M-126 -270Q-10 -386 118 -330M-104 -308Q10 -404 92 -368M-60 -284Q50 -312 128 -276" stroke="#000" strokeOpacity=".16" strokeWidth={8} fill="none" strokeLinecap="round" /></g>}</>;
};

export const Character: React.FC<Pose & { look: Look; itemL?: React.ReactNode; itemR?: React.ReactNode; only?: "L" | "R"; hide?: "L" | "R" }> = ({
  look: l, tilt = 0, headX = 0, headY = 0, shrug = 0, breathe = 0, eye = 1, lookX = 0, lookY = 0, browY = 0, worry = 0, tired = 0, smile = 0, open = 0,
  handL = [-150, 430], handR = [150, 430], elbowL, elbowR, itemL, itemR, only, hide,
}) => {
  const deep = [1, 3, 5].reduce((n, i) => n + parseInt(l.skin.slice(i, i + 2), 16), 0) < 330, id = useId().replace(/[^a-zA-Z0-9]/g, ""), build = l.build ?? 1, fill = l.pattern ? `url(#${id}p)` : l.topColor, collar = l.topAccent, short = l.sleeves === "short";
  const arm = (side: 1 | -1, hand: P, item: React.ReactNode, elbow?: P) => {
    const sx = side * 178, sy = 112 - shrug, a = ik(side, sx, sy, hand), [ex, ey] = elbow ?? [a.ex, a.ey], [wx, wy] = elbow ? hand : [a.wx, a.wy], ang = Math.atan2(wy - ey, wx - ex), c = Math.cos(ang), s = Math.sin(ang), grip = Boolean(item);
    const cx = ex + c * 62, cy = ey + s * 62, sleeve = short ? `M${sx} ${sy}L${sx + (ex - sx) * 0.62} ${sy + (ey - sy) * 0.62}` : `M${sx} ${sy}L${ex} ${ey}L${cx} ${cy}`, skin = short ? `M${sx + (ex - sx) * 0.5} ${sy + (ey - sy) * 0.5}L${ex} ${ey}L${wx} ${wy}` : `M${ex} ${ey}L${wx} ${wy}`;
    return (
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={sleeve} stroke="#0B1A30" strokeOpacity={0.2} strokeWidth={112} transform="translate(0 7)" />
        <path d={skin} stroke={l.shade} strokeWidth={short ? 72 : 62} /><path d={skin} stroke={l.skin} strokeWidth={short ? 60 : 52} transform={`translate(${-side * 3} -3)`} />
        <path d={sleeve} stroke={l.topColor} strokeWidth={100} />{l.pattern && <path d={sleeve} stroke={fill} strokeWidth={100} />}
        {!short && <path d={`M${cx - s * 42} ${cy + c * 42}L${cx + s * 42} ${cy - c * 42}`} stroke={collar} strokeWidth={22} />}
        <g transform={`translate(${wx} ${wy})`}>
          <g transform={`rotate(${(ang * 180) / Math.PI})`}>
            <ellipse cx={16} rx={44} ry={36} fill={l.shade} /><ellipse cx={15} cy={-3} rx={42} ry={33} fill={l.skin} />
            {!grip && <g stroke={l.skin} strokeWidth={19}>{[-23, -8, 8, 23].map((y, i) => <path key={i} d={`M40 ${y}Q${66 + (i % 3) * 4} ${y * 1.1} ${78 - Math.abs(y) * 0.35} ${y * 1.05 + 4}`} />)}<path d={`M8 ${side * 24}Q26 ${side * 48} 46 ${side * 50}`} strokeWidth={21} /><g stroke={l.shade} strokeWidth={3} strokeOpacity={0.6}>{[-15, 0, 16].map((y) => <path key={y} d={`M46 ${y}L62 ${y * 1.05}`} />)}</g></g>}
          </g>
          {item}
          {grip && <g stroke={l.skin} strokeWidth={20}>{[-32, -11, 10, 31].map((y, i) => <path key={i} d={`M${side * 50} ${y}L${side * 24} ${y + 2}`} />)}<path d={`M${-side * 46} 22Q${-side * 50} -8 ${-side * 40} -34`} strokeWidth={22} /></g>}
        </g>
      </g>
    );
  };
  const eyeAt = (x: number, n: number) => {
    const ry = Math.max(0.5, 19 * eye);
    return <g transform={`translate(${x} -202)`}><clipPath id={`${id}e${n}`}><ellipse rx={24} ry={ry} /></clipPath><ellipse rx={24} ry={ry} fill="#fff" /><g clipPath={`url(#${id}e${n})`}><circle cx={lookX * 10} cy={lookY * 8} r={12.5} fill="#3A2318" /><circle cx={lookX * 10} cy={lookY * 8} r={6} fill="#120A08" /><circle cx={lookX * 10 + 4.5} cy={lookY * 8 - 4.5} r={3.4} fill="#fff" /></g>
      <path d={`M-26 ${2 - ry * 0.1}Q0 ${-ry * 1.95} 26 ${2 - ry * 0.1}`} stroke="#33201A" strokeWidth={l.earrings ? 7.5 : 5.5} fill="none" strokeLinecap="round" /><path d={`M-19 28Q0 ${36 + tired * 3} 19 28`} stroke={l.shade} strokeWidth={4 + tired * 2} strokeOpacity={0.35 + tired * 0.5} fill="none" strokeLinecap="round" /></g>;
  };
  const brow = (s: 1 | -1) => <path d={`M${s * 80} ${-240 - browY + worry * 10}Q${s * 52} ${-262 - browY} ${s * 20} ${-243 - browY - worry * 20}`} stroke={l.hairStyle === "none" || l.hairStyle === "bald" ? (deep ? "#1C1210" : "#4A3A34") : l.hair} strokeWidth={l.earrings ? 9 : 13} fill="none" strokeLinecap="round" />;
  const my = -84, mw = 40 + smile * 9, c = smile * 22, tip = -101 - smile * 11;
  return (
    <g transform={`scale(${build} 1)`}>
      <defs>
        {l.pattern && <pattern id={`${id}p`} width={56} height={56} patternUnits="userSpaceOnUse"><rect width={56} height={56} fill={l.topColor} /><rect x={8} width={16} height={56} fill={collar} opacity={l.pattern === "stripe" ? 0.85 : 0.4} />{l.pattern === "check" && <rect y={8} width={56} height={16} fill={collar} opacity={0.4} />}</pattern>}
        <clipPath id={`${id}b`}><path d="M-62 -14C-110 26 -190 34 -216 104C-240 220 -250 430 -238 700L238 700C250 430 240 220 216 104C190 34 110 26 62 -14Z" /></clipPath>
      </defs>
      {!only && <>
        <g transform={`translate(${headX} ${headY - shrug * 0.15}) rotate(${tilt} 0 -40)`}><HairBack l={l} /></g>
        <g transform={`translate(0 ${-shrug * 0.6}) scale(${1 + breathe * 0.012} ${1 + breathe * 0.01})`}>
          {l.top === "hoodie" && <path d="M-150 70C-170 -60 170 -60 150 70Q0 130 -150 70Z" fill={l.topColor} stroke="#000" strokeOpacity=".14" strokeWidth={6} />}
          <g clipPath={`url(#${id}b)`}>
            <rect x={-260} y={-30} width={520} height={740} fill={l.topColor} />{l.pattern && <rect x={-260} y={-30} width={520} height={740} fill={fill} />}
            {l.top === "blazer" && <><path d="M-70 -20L0 250L70 -20Z" fill={collar} /><path d="M-62 -14L-130 60L-86 96L-8 270L-8 720M62 -14L130 60L86 96L8 270L8 720" stroke="#000" strokeOpacity=".22" strokeWidth={7} fill="none" /></>}
            {(l.top === "shirt" || l.top === "kurta") && <><path d={l.top === "kurta" ? "M-13 40V260H13V40" : "M-15 60V720M15 60V720"} stroke="#0B1A30" strokeOpacity=".18" strokeWidth={4} fill="none" />{(l.top === "kurta" ? [90, 150, 210] : [130, 250, 370, 490]).map((y) => <circle key={y} cy={y} r={8} fill={collar} stroke="#0B1A30" strokeOpacity=".25" strokeWidth={2} />)}</>}
            {l.top === "apron" && <><path d="M-96 150H96L150 330V720H-150V330Z" fill={collar} /><path d="M-96 150L-74 0M96 150L74 0" stroke={collar} strokeWidth={26} /><rect x={-70} y={400} width={140} height={110} rx={14} fill="#000" opacity=".12" /></>}
            <path d="M120 -30L260 -30L260 720L150 720C190 420 180 200 120 -30Z" fill="#0B1A30" opacity=".12" />
          </g>
          <path d="M-50 -70L50 -70L56 6Q0 74 -56 6Z" fill={l.shade} />
          {l.top === "shirt" && <path d="M-60 -20L-8 62L-78 92Q-108 34 -60 -20ZM60 -20L8 62L78 92Q108 34 60 -20Z" fill={collar} stroke="#0B1A30" strokeOpacity=".14" strokeWidth={4} />}
          {l.top === "kurta" && <path d="M-60 -14Q0 74 60 -14L66 8Q0 98 -66 8Z" fill={collar} />}
          {(l.top === "tee" || l.top === "apron") && <path d="M-64 -8Q0 84 64 -8" stroke="#0B1A30" strokeOpacity=".2" strokeWidth={9} fill="none" />}
          {l.top === "hoodie" && <path d="M-70 -4Q0 92 70 -4M-34 60V170M34 60V170" stroke={collar} strokeWidth={9} fill="none" strokeLinecap="round" />}
        </g>
        <g transform={`translate(${headX} ${headY - shrug * 0.15}) rotate(${tilt} 0 -40)`}><g transform={`scale(${l.headWidth ?? 1} 1)`}>
          <ellipse cx={-113} cy={-190} rx={21} ry={34} fill={l.shade} /><ellipse cx={113} cy={-190} rx={21} ry={34} fill={l.shade} />
          {l.earrings && l.headwear !== "scarf" && [-116, 116].map((x) => <circle key={x} cx={x} cy={-146} r={11} fill={l.earrings} />)}
          <path d="M-110 -235C-114 -352 114 -352 110 -235C114 -160 102 -92 62 -52C36 -30 -36 -30 -62 -52C-102 -92 -114 -160 -110 -235Z" fill={l.skin} /><path d="M110 -235C114 -160 102 -92 62 -52C44 -36 16 -32 0 -33C62 -56 84 -130 76 -250Z" fill={l.shade} opacity=".36" />
          {(l.facialHair === "beard" || l.facialHair === "stubble") && <path d="M-108 -190C-106 -110 -84 -66 -56 -44C-32 -18 32 -18 56 -44C84 -66 106 -110 108 -190C92 -140 70 -122 44 -120Q0 -132 -44 -120C-70 -122 -92 -140 -108 -190Z" fill={l.hair} opacity={l.facialHair === "beard" ? 1 : 0.22} />}
          {!l.headwear && <HairFront l={l} id={id} />}
          {[-66, 66].map((x) => <ellipse key={x} cx={x} cy={-146} rx={24} ry={15} fill="#E0604F" opacity={0.1 + Math.max(0, smile) * 0.18} />)}
          {eyeAt(-48, 0)}{eyeAt(48, 1)}{brow(-1)}{brow(1)}{l.headwear && <HairFront l={l} id={id} />}
          <path d="M-7 -196C-10 -174 -24 -158 -19 -146C-11 -135 11 -135 19 -146C24 -158 10 -174 7 -196Z" fill={l.shade} opacity=".7" />
          {open > 0.04
            ? <g><path d={`M${-mw} ${my - c * 0.4}Q0 ${my + c * 0.25} ${mw} ${my - c * 0.4}Q${mw * 0.8} ${my + 8 + open * 38 + c * 0.4} 0 ${my + 10 + open * 42 + c * 0.4}Q${-mw * 0.8} ${my + 8 + open * 38 + c * 0.4} ${-mw} ${my - c * 0.4}Z`} fill="#5E1F1C" />{smile > 0.2 && <path d={`M${-mw + 7} ${my - c * 0.3 + 1}Q0 ${my + c * 0.3 + 1} ${mw - 7} ${my - c * 0.3 + 1}Q0 ${my + c * 0.6 + 17} ${-mw + 7} ${my - c * 0.3 + 1}Z`} fill="#fff" />}</g>
            : <path d={`M${-mw} ${my - c * 0.45}Q0 ${my + c * 0.95} ${mw} ${my - c * 0.45}`} stroke={l.facialHair === "beard" ? "#D9998A" : deep ? "#C9786B" : l.earrings ? "#A33B42" : "#7A3A28"} strokeWidth={l.earrings ? 9 : 7} fill="none" strokeLinecap="round" />}
          {(l.facialHair === "moustache" || l.facialHair === "beard") && <path d={`M0 -124C-22 -136 -60 -128 -72 ${tip}C-50 ${tip - 3} -24 -102 0 -110C24 -102 50 ${tip - 3} 72 ${tip}C60 -128 22 -136 0 -124Z`} fill={l.hair} />}
          {l.glasses && <g fill="#EAF5FF" fillOpacity=".14" stroke="#2C2529" strokeWidth={6.5}>{l.glasses === "square" ? <><rect x={-86} y={-231} width={74} height={58} rx={16} /><rect x={12} y={-231} width={74} height={58} rx={16} /></> : <><circle cx={-48} cy={-202} r={37} /><circle cx={48} cy={-202} r={37} /></>}<path d="M-12 -206Q0 -214 12 -206M-86 -208L-112 -204M86 -208L112 -204" fill="none" /></g>}
        </g></g>
      </>}
      {hide !== "L" && only !== "R" && arm(-1, handL, itemL, elbowL)}{hide !== "R" && only !== "L" && arm(1, handR, itemR, elbowR)}
    </g>
  );
};

/** Something to hold. Draw more props the same way: small, centred on the palm */
export const Phone: React.FC<{ rot?: number; back?: boolean; screen?: string }> = ({ rot = 0, back, screen = "#F3F7FD" }) => (
  <g transform={`rotate(${rot})`} strokeLinecap="butt"><rect x={-44} y={-104} width={88} height={168} rx={15} fill="#10151F" />{back ? <><rect x={-39} y={-99} width={78} height={158} rx={12} fill="#2B3446" /><circle cx={-20} cy={-78} r={9} fill="#0D1220" /><circle cx={-20} cy={-54} r={9} fill="#0D1220" /></> : <rect x={-37} y={-96} width={74} height={152} rx={9} fill={screen} />}</g>
);
