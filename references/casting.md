# From script to cast

Do this before opening `video.json`. The script is the brief: every choice below must point at words in it, or at the audience it is written for.

## 1. Read it for evidence

Go through the script once for each question and note the exact words.

| Question | Where the answer hides |
|---|---|
| Who speaks? | Speaker labels. "I", "we", "my shop": a character. "With <product> you can...": a narrator |
| Who is only seen or mentioned? | "the customer", "my boss", "the kids" |
| Who are they? | Job, age, family words, slang, formality, what they worry about |
| Where and when? | Shop, kitchen, clinic, bus, late at night, month end |
| What do they feel, line by line? | Punctuation, exclamations, questions, stage directions |
| What must be on screen? | Every noun that could be a prop, every number |
| What is promised? | Claims, prices, names. These are the user's, never yours to change |

No labels at all: one narrator speaks, and a silent character from the audience lives through the story. One "I" from start to end: that character speaks everything, also the product lines, unless the tone changes there.

## 2. Show the casting table

One row per person. Send it to the user with the scene list and wait for their yes before recording anything.

| Speaker | From the script | Look | Voice |
|---|---|---|---|
| Night nurse | "third double shift this week" | 40s, tied-back hair, tired eyes, plain tunic, warm brown skin | Female, 40s, low and dry, slow, a little hoarse |
| Rookie | "wait, it does that by itself?" | 20s, short curls, round glasses, bright tee | Male, 20s, light, fast, surprised |
| Narrator | product lines, no "I" | not drawn | Female, 30s, calm, sure |

If the script gives no age, gender or region for someone, choose from the audience, say it was your choice, and let the user change it. Give people of any group a job and a personality, never a stereotype.

## 3. Make the characters

`cast.<id>.look` in `video.json`:

- `skin` and `shade` (the same colour, darker), `hair`
- `hairStyle`: short, side, bun, long, bob, curly, bald, none
- `headwear`: cap, turban, scarf, with `headwearColor`
- `facialHair`: moustache, beard, stubble. `glasses`: round, square. `earrings` (a colour). `greyTemples`
- `top`: shirt, tee, kurta, hoodie, blazer, apron, with `topColor`, `topAccent`, `pattern` (check, stripe), `sleeves` (long, short)
- `headWidth` and `build`: 0.88 to 1.12

Rules that make a cast work:

- Each person has a different outline: hair or headwear first, then build, then clothes. Two people must be told apart as black shapes.
- Give each a colour of their own, away from the wall colour behind them. The main character gets the strongest contrast.
- Clothes and props follow the job in the script. Something missing (a helmet, a stethoscope, a uniform cap)? Draw it: extend `src/kit/Character.tsx` or pass it as `itemL` / `itemR`.
- Not a person at all (a robot, a parcel, a tooth)? Draw it as its own component with the same props, `smile`, `open`, `eye`, `lookX`, and drive it the same way.

Run `python make.py cast` and compare the picture with the table.

## 4. Make the voices

Every speaker gets a voice of their own. Write `cast.<id>.voice.describe` from the same evidence, in this order:

> Native <language>, <accent>. <Gender>, <age>. Studio quality. Persona: <who they are in five words>. Emotion: <main feeling, and where it turns>. <Pacing>.

"Native Spanish, thick Andalusian accent. Male, in his 60s. Studio quality. Persona: proud baker, talks to everyone. Emotion: warm, then suddenly worried. Relaxed pacing."

Say "thick" rather than "strong" for an accent. Leave out studio effects such as echo or phone. Then either have a new voice made from this text or search a library for it: `voice.md`. Voices that talk to each other must differ in pitch or age, so the viewer knows who speaks with eyes closed.
