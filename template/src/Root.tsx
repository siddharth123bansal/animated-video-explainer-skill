import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { Character, type Look, Phone, type Pose, swing } from "./kit/Character";
import { display } from "./kit/fonts";
import { look, TL, V } from "./timeline";
import { Video } from "./Video";

const drawn = Object.entries(V.cast as unknown as Record<string, { look: Look | null }>).filter((c): c is [string, { look: Look }] => Boolean(c[1].look));
const up = swing(-1, [-150, 300], [-285, -220], 1), upR = swing(1, [150, 300], [285, -220], 1);
const MOODS: [string, Pose & { itemR?: React.ReactNode }][] = [
  ["neutral", { smile: 0.2 }], ["talking", { smile: 0.4, open: 0.5, handL: [-90, 250], handR: [120, 240] }], ["joy", { smile: 1, open: 0.5, browY: 10, handL: up.hand, elbowL: up.elbow, handR: upR.hand, elbowR: upR.elbow }],
  ["shock", { smile: -0.3, open: 0.95, eye: 1.55, browY: 24, worry: 0.3, shrug: 14, handL: [-230, 60], handR: [230, 60] }], ["sad", { smile: -0.8, worry: 0.9, tired: 0.8, eye: 0.85, headY: 20, tilt: 4, lookY: 0.6, shrug: -12 }], ["phone", { smile: 0.5, lookX: 0.8, lookY: 0.4, handR: [250, 120], itemR: <Phone back rot={-6} /> }],
];
/** Every drawn cast member in every mood. Look at this before building any scene */
const CastSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#D9E2E8" }}><svg viewBox={`0 0 ${MOODS.length * 760} ${drawn.length * 1000}`} width="100%" height="100%">
    {drawn.map(([id, c], r) => MOODS.map(([mood, pose], i) => <g key={id + mood}><svg x={i * 760} y={r * 1000} width={760} height={1000}><g transform="translate(380 470)"><Character look={c.look} {...pose} /></g></svg><text x={i * 760 + 380} y={r * 1000 + 975} textAnchor="middle" fontFamily={display} fontWeight={700} fontSize={48} fill={look.ink}>{id}: {mood}</text></g>))}
  </svg></AbsoluteFill>
);
export const Root: React.FC = () => <>
  <Composition id="Video" component={Video} width={1080} height={1920} fps={TL.fps} durationInFrames={TL.total} />
  <Composition id="Cast" component={CastSheet} width={2280} height={Math.max(1, drawn.length) * 500} fps={30} durationInFrames={1} />
</>;
