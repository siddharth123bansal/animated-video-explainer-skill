import React from "react";
import type { SetColors } from "../timeline";

/** Plain set pieces, coloured by video.json > sets. Build the place the script names out of these, and draw what is missing in the scene file. */
type C = { c: SetColors };
export const FLOOR = 1240;
export const Wall: React.FC<C & { children?: React.ReactNode }> = ({ c, children }) => <g><rect x={-200} y={-200} width={1480} height={2320} fill={c.wall} /><rect x={-200} y={FLOOR} width={1480} height={900} fill={c.wallLow} /><rect x={-200} y={FLOOR - 9} width={1480} height={18} fill={c.trim} />{children}</g>;
export const Window: React.FC<C & { x: number; y: number; w?: number; h?: number; night?: boolean; children?: React.ReactNode }> = ({ c, x, y, w = 260, h = 340, night, children }) => (
  <g transform={`translate(${x} ${y})`}><rect x={-16} y={-16} width={w + 32} height={h + 32} rx={10} fill={c.woodDark} /><rect width={w} height={h} fill={night ? "#101B38" : c.sky} />{night ? <circle cx={w * 0.72} cy={h * 0.24} r={30} fill="#F5EFD0" /> : <circle cx={w * 0.74} cy={h * 0.22} r={34} fill={c.light} />}{children}<path d={`M${w / 2} 0V${h}M0 ${h / 2}H${w}`} stroke={c.woodDark} strokeWidth={12} /></g>
);
/** Soft beam of daylight. Moves a little so a still scene is never frozen */
export const Sunbeam: React.FC<C & { x: number; y: number; f: number; o?: number }> = ({ c, x, y, f, o = 0.3 }) => <path d={`M${x} ${y}L${x + 260} ${y}L${x + 20} 1920L${x - 760} 1920Z`} fill={c.light} opacity={o + 0.05 * Math.sin(f / 14)} />;
export const Shelf: React.FC<C & { x: number; y: number; w: number; children?: React.ReactNode }> = ({ c, x, y, w, children }) => <g transform={`translate(${x} ${y})`}>{children}<rect width={w} height={17} rx={3} fill={c.wood} /><rect y={15} width={w} height={8} fill={c.woodDark} /></g>;
export const Frame: React.FC<C & { x: number; y: number; w?: number; h?: number; children?: React.ReactNode }> = ({ c, x, y, w = 190, h = 230, children }) => <g transform={`translate(${x} ${y})`}><rect x={-14} y={-14} width={w + 28} height={h + 28} rx={8} fill={c.wood} /><rect width={w} height={h} fill={c.light} />{children}</g>;
export const Plant: React.FC<{ x: number; y: number; f: number; s?: number; pot?: string }> = ({ x, y, f, s = 1, pot = "#C65B3A" }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-44 0L44 0L34 -78L-34 -78Z" fill={pot} transform="scale(1 -1) translate(0 78)" />{[-52, -26, 0, 26, 52].map((a) => <path key={a} d="M0 -74C-34 -140 -22 -200 0 -232C22 -200 34 -140 0 -74" fill={a % 52 ? "#3F8F5B" : "#57AD72"} transform={`rotate(${a + Math.sin(f / 22 + a) * 1.5} 0 -74)`} />)}</g>;
export const Lamp: React.FC<{ x: number; y: number; color: string; glow?: number }> = ({ x, y, color, glow = 0.5 }) => <g transform={`translate(${x} ${y})`}><path d={`M0 -${y + 200}V0`} stroke="#3A3036" strokeWidth={7} /><path d="M-84 60Q-70 -22 0 -24Q70 -22 84 60Z" fill={color} /><ellipse cy={60} rx={84} ry={15} fill="#FFF3C9" /><path d="M-84 60L-330 900H330L84 60Z" fill="#FFF0BE" opacity={0.16 * glow} /></g>;
/** Table or counter in front of a character. Put props on it at the same y */
export const Counter: React.FC<C & { y?: number; x?: number; w?: number; children?: React.ReactNode }> = ({ c, y = 1400, x = -200, w = 1480, children }) => <g><rect x={x} y={y} width={w} height={800} fill={c.wood} /><rect x={x} y={y} width={w} height={40} fill={c.woodDark} opacity={0.35} /><rect x={x - 20} y={y - 26} width={w + 40} height={42} rx={10} fill={c.trim} />{children}</g>;
/** Darkens the edges when the mood drops */
export const Gloom: React.FC<{ o: number }> = ({ o }) => <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 75% 55% at 50% 50%, transparent 50%, rgba(5,8,20,.72) 100%)", opacity: o }} />;
