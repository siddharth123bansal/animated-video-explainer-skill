import video from "../video.json";
import type { Look } from "./kit/Character";
import raw from "./timeline.json";

/** Everything below is written by audio/plan.py from video.json and the recorded lines. Never edit timeline.json by hand. */
export type Pt = [number, number];
export type Cam = [number, number, number];
export type Card = { kind: "step" | "amount" | "change"; n?: string; text?: string; label?: string; from?: string; to?: string; color?: string };
export type Act = { f: number; click?: Pt; point?: Pt; screen?: string; typed?: string[]; ring?: [number, number, number, number]; color?: string; delta?: { x: number; y: number; text: string }; chip?: number; flip?: boolean; card?: Card };
export type DemoStep = { id: string; f: number; end: number; screen?: string; enter?: boolean; cam?: Cam | Cam[]; card?: Card; acts: Act[]; gather?: { screen: string; cam: Cam }[] };
export type Demo = { heading: { num?: string; word: string; arrow?: boolean }; chips: string[]; note?: string; screens: Record<string, { src: string; w: number }> };
/** talk = how wide each speaker's mouth is on every frame of the scene, measured from the recording */
export type SceneT = { id: string; kind: string; in: string; from: number; len: number; marks: Record<string, number>; lines: Record<string, { from: number; to: number; who: string }>; talk: Record<string, number[]>; demo?: Demo; steps?: DemoStep[] };
export type Timeline = { fps: number; total: number; tail: number; scenes: SceneT[] };
export type SetColors = { wall: string; wallLow: string; trim: string; wood: string; woodDark: string; sky: string; light: string };

export const V = video, TL = raw as unknown as Timeline, look = video.look;
export const scene = (id: string) => { const s = TL.scenes.find((x) => x.id === id); if (!s) throw new Error(`No scene "${id}" in timeline.json. Run: python make.py plan`); return s; };
/** The drawn look of a cast member in video.json */
export const cast = (id: string) => { const c = (video.cast as unknown as Record<string, { look: Look | null } | undefined>)[id]; if (!c?.look) throw new Error(`"${id}" has no look in video.json > cast`); return c.look; };
export const setColors = (id: string) => { const c = (video.sets as unknown as Record<string, SetColors | undefined>)[id]; if (!c) throw new Error(`No set "${id}" in video.json > sets`); return c; };
/** 0..1 mouth opening of a speaker on this frame */
export const talk = (s: SceneT, who: string, f: number) => s.talk[who]?.[Math.min(Math.max(0, f), s.talk[who].length - 1)] ?? 0;
/** Frames of a mark. Throws instead of drawing the wrong moment */
export const mark = (s: SceneT, name: string) => { const m = s.marks[name]; if (m === undefined) throw new Error(`Scene "${s.id}" has no mark "${name}" in video.json`); return m; };
