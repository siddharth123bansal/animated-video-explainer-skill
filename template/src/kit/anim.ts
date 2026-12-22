import { Easing, interpolate, spring } from "remotion";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const smooth = Easing.bezier(0.45, 0, 0.2, 1), out = Easing.bezier(0.16, 1, 0.3, 1), linear = (t: number) => t;
/** Clamped keyframes: k(frame, [frames], [values]) */
export const k = (f: number, at: number[], to: number[], ease: (n: number) => number = smooth) => interpolate(f, at, to, { ...clamp, easing: ease });
/** Springy 0 -> 1 that starts at a frame */
export const pop = (f: number, at: number, damping = 11, stiffness = 170) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping, stiffness, mass: 0.7 } }));
/** Multiply the eye size by this: eyes shut for a moment at the given frames */
export const blink = (f: number, at: number[]) => Math.min(1, ...at.map((t) => interpolate(f, [t - 2, t, t + 3], [1, 0.06, 1], clamp)));
/** A hit that dies away: use for scale bumps, flashes and shakes */
export const kick = (f: number, at: number, size: number, decay = 5) => (f >= at ? size * Math.exp(-(f - at) / decay) : 0);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
