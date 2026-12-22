# Drawing the scenes

One component per scene in `src/scenes/`, listed in `src/scenes/index.ts`. `Hook.tsx` and `Problem.tsx` in the template show the technique. Read them, then replace them.

## How a scene is written

```tsx
const T = scene("Clinic"), c = setColors("clinic"), hit = mark(T, "hit");       // times come from the voice
const f = useCurrentFrame(), m = talk(T, "nurse", f);                           // 0..1, how wide the mouth is right now
const relief = k(f, [hit, hit + 14], [0, 1]);                                   // one number per feeling
<Character look={cast("nurse")} open={m * 0.7} smile={mix(-0.5, 0.9, relief)} browY={relief * 10} eye={blink(f, [20, 95])} breathe={Math.sin(f / 12)} />
```

Never type a frame number for something that belongs to a word: make a mark.

## Acting

| Feeling | Face | Body |
|---|---|---|
| Joy | smile 0.9 to 1, browY 8 to 14 | small hops, arms up, sway |
| Shock | eye 1.5, open 0.9, browY 24, smile -0.3 | freeze, camera jumps in, 0.5 s shake |
| Worry | worry 0.8, smile -0.3, eyes to the side | shrug 15, hands close |
| Sad, tired | smile -0.6, worry 0.8, tired 0.8, lookY 0.5 | head down 20, shrug -12, slow |
| Thinking | lookX 0.8, lookY -0.6, one hand at 110,200 | tilt 6 |
| Relief | smile 0.7, eye 0.85 | long breath, shoulders down |

- Someone behind a window, a counter or a door: draw them first, then the wall with the opening over them, or clip them with a `clipPath` of the opening.
- A change of feeling takes 2 frames for shock and 12 to 18 for everything else.
- Someone is always alive: breathing, a blink every 2 to 3 s, eyes that move before the head.
- Listeners react. Whoever does not speak looks at the speaker and shifts on the key word.
- Arms: `swing(side, from, to, t)` returns `hand` and `elbow`. Pass both. Hands more than 80 from the shoulder.
- `Burst` needs the centre of every face in `faces`, so confetti stays off them.

## Places

`src/kit/Room.tsx` has Wall, Window, Sunbeam, Shelf, Frame, Plant, Lamp, Counter and Gloom, coloured from `sets`. They are the plain base. Two or three things drawn for this script make the place: the dental chair, the delivery crates, the bus stop. Draw them large and simple, in the scene file.

Layout for 1080x1920: titles and numbers from y 160 to 540, faces from 560 to 1100, nothing important below 1560 or in the right 120 px of the lower half, where apps put their buttons. Characters at scale 1.1 to 1.3.

Change the place, the time of day or the camera distance with every scene. A slow zoom of 3 to 7 % keeps a still scene alive.

## Words on screen

`Title` for 2 to 4 words, `Stat` for the one number the story turns on. They appear on the spoken word. Never subtitle the voice line by line with these. For another alphabet, change the font and `subsets` in `src/kit/fonts.ts` to one that covers it.

## Music and effects

The tune is composed from `key`, `seed`, `bpm` and `lead`. Choose them for the product: a law firm is not a snack bar. Let the music stop for the turn (`silence`), that beat is worth more than any effect. One effect per moment, at 0.3 to 0.6, before the word and not on it.
