import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { k, out } from "./kit/anim";
import { AppDemo } from "./kit/AppDemo";
import { EndCard } from "./kit/ui";
import { SCENES } from "./scenes";
import { look, mark, type SceneT, TL } from "./timeline";

/** Each scene is revealed over the tail of the one before it: none | cut | up | down | left | iris */
const Reveal: React.FC<{ kind: string; children: React.ReactNode }> = ({ kind, children }) => {
  const f = useCurrentFrame(), p = kind === "none" || kind === "cut" ? 1 : k(f, [0, 17], [0, 1], out), q = 1 - p;
  const move = { up: `0 ${q * 1920}px`, down: `0 ${-q * 1920}px`, left: `${q * 1080}px 0` }[kind];
  return <AbsoluteFill style={p >= 1 ? undefined : kind === "iris" ? { clipPath: `circle(${p * 1160}px at 540px 960px)` } : { translate: move }}>{children}</AbsoluteFill>;
};
const Picture: React.FC<{ s: SceneT }> = ({ s }) => {
  if (s.kind === "demo") return <AppDemo id={s.id} />;
  if (s.kind === "end") return <EndCard cta={mark(s, "cta")} />;
  const C = SCENES[s.id]; if (!C) throw new Error(`Scene "${s.id}" is missing in src/scenes/index.ts`);
  return <C />;
};
export const Video: React.FC = () => (
  <AbsoluteFill style={{ background: look.dark }}>
    {TL.scenes.map((s) => <Sequence key={s.id} name={s.id} from={s.from} durationInFrames={Math.min(s.len + TL.tail, TL.total - s.from)}><Reveal kind={s.in}><Picture s={s} /></Reveal></Sequence>)}
    <Audio src={staticFile("audio/mix.wav")} />
  </AbsoluteFill>
);
