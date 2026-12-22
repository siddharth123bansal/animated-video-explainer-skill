# video.json

One file holds everything about this video. `template/video.json` is a complete working sample of the format.

| Field | Meaning |
|---|---|
| `product` | `name`, `url`, `cta` as shown at the end, `logo`: a file in `public/`, e.g. `"logo.png"` |
| `file` | Name of the MP4 without the ending |
| `language` | Language code for voices and checks: `en`, `hi`, `es-MX` |
| `look` | `primary`, `dark` (background), `accent` (one highlight), `ink` (text), `paper`, `good`, `bad`. Take them from the product, check white text on `primary` is readable |
| `say` | `{ "as written": "as given to the voice" }`, used everywhere |
| `confusions` | How the product name could be misheard |
| `cast` | One entry per person, also silent ones and the narrator: `who`, `from` (the words in the script that led to it), `look` (or `null` when never drawn), `voice` |
| `voice` | `describe`, `guide` (stand-in voice), `rate` and `pitch` for the guide, `id` and `name` of the real voice. Optional: `model`, `settings`, `designModel` for ElevenLabs |
| `sets` | One colour set per place: `wall`, `wallLow`, `trim`, `wood`, `woodDark`, `sky`, `light` |
| `music` | `key` (C to B), `seed` (any number, a new one gives a new tune), `bpm` per mood, `lead`: pluck, bell, marimba, soft. `percussion`: kit, hand, none |
| `whisper` | Optional speech model for the checks, `small` by default. Use `medium` if a language is transcribed badly |

## Scenes

| Field | Meaning |
|---|---|
| `id` | Also the component name in `src/scenes/index.ts` |
| `kind` | `scene` (you draw it), `demo` (built from `steps`), `end` (end card, needs a mark `cta`) |
| `in` | How it arrives: none, cut, up, down, left, iris |
| `lead`, `hold` | Seconds before the first line and after the last |
| `ambience` | `room` or `street`, very quiet |
| `music` | A mood, or `[["bright", "start"], ["silence", "hit"], ["tense", "hit+0.6"]]`. Moods: bright, upbeat, warm, tense, silence |
| `lines` | `id` (unique in the whole video), `who`, `mood`, `text`, `after` (pause in seconds) |
| `marks` | Named moments, in order. The scene reads them with `mark(T, "hit")` |
| `sfx` | `[name, time, volume 0 to 1]`. Names: pop, kaching, scratch, boom, whoosh, tick, click, ping, thud, paper, drawer, clink, step, hangup |

## Writing a time

`h1.start` `h1.end` `h1.mid` `h1.loud` (loudest point), `h1@twenty` (the moment a word is said, as the check heard it), another mark, `start` or `end` of the scene. Add seconds with `+0.2` or `-0.1`.

## Demo steps

| Field | Meaning |
|---|---|
| `demo` | `heading` (`num`, `word`, `arrow`), `chips` (2 to 4 results that get ticked), `note`, `screens` (names from the capture) |
| `line` | The spoken line of this step. Leave it out for a silent step |
| `screen` | What is shown when the step starts. `enter: true` slides in a new page |
| `cam` | `{ "on": "box", "zoom": 1.2 }`, or two of them in a list for a slow move. No `cam`: the whole page |
| `card` | `{ kind: "step", n, text }`, `{ kind: "amount", label, to }` or `{ kind: "change", label, from, to }` |
| `do` | Actions in order. Each has one of `click`, `point`, `typed` (list of screens, one per keystroke), `screen` (what it changes to), and may add `ring`, `delta` (`on`, `text`), `chip` (ticks number n, from 0), `flip` (turns a change card), `color`, `card` |
| time of an action | By itself about 1 s after the one before. `wait` changes that, `atLine: "@sent"` or `"end-0.3"` ties it to the voice |
| `after`, `settle`, `min` | Seconds after the line, after the last action, and the shortest length of the step |
| `gather` | Last step only: four `{ "screen", "cam" }` shown together around the logo |
