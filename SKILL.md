---
name: animated-video-explainer-skill
description: Use when someone wants an animated explainer, ad or promo video for a product, app, website or business, from their script or just an idea. Covers 2D motion graphics, cartoon characters, voiceover in any language, vertical 9:16 reels, shorts and stories, app demo videos, and changes to a video made this way (voice, pacing, pronunciation, characters, demo).
license: Proprietary. LICENSE has complete terms
---

# Animated explainer video

Turns the user's script into a finished vertical video (1080x1920 MP4): drawn characters, a voice for every speaker, original music and effects, and a demo of the real product. Built with Remotion and Python from `template/`.

**The script decides everything.** Who appears, how they look, how they sound, where they are, the colours and the music are worked out from the script and the product each time. The template is an engine with a throwaway sample inside. Nothing of the sample (product, people, voices, story, colours, tune) goes into a real video, and nothing carries over from the last video you made.

**The voice comes first.** Record, measure, then draw. Every movement is placed from the recorded words, so pictures are never timed by guess.

**You cannot hear.** Every claim about sound comes from a check that measures it. Say so to the user and ask them to listen.

## Steps

Run everything from the project folder. `python make.py` lists the commands.

1. **Read the script and cast it.** Follow `references/casting.md`: find every speaker, place, prop, emotion and claim, then show the user one casting table (speaker, what the script says about them, how they will look, how they will sound). Keep the user's words exactly. No script yet: write one with `references/script.md` and get a yes.
2. **Ask only for what is missing**, in one message: the script, a way to see the product (link, local build or screenshots), the logo, and where the voices come from (`references/voice.md`).
3. **Set up.** Copy `template/` to a new folder outside this skill and outside the user's source code, then `python make.py setup`.
4. **Fill in `video.json`** (`references/video-json.md`): replace every value in it. Delete `Hook.tsx`, `Problem.tsx`, `example-app/` and `capture/steps.json`, and leave `src/scenes/index.ts` with an empty `SCENES = {}` until your first scene exists. If the script uses another alphabet, set the fonts in `src/kit/fonts.ts` now.
5. **Draw the cast.** Run `python make.py guide`, `python make.py plan`, then `python make.py cast`, and look at the picture. Each character must match the table and be told apart at a glance. (While there is a demo scene, capture the screens before `plan`.)
6. **Get the real voices.** Try two or three candidates per speaker on the hardest line and the product name, let the user choose, record, then `python make.py cut` and `python make.py voice`. Guide voices are for drafts only.
7. **Capture the product** with demo data: `references/demo.md`, then `python make.py capture`.
8. **Build the scenes** in `src/scenes/` (`references/scenes.md`). After each one: `python make.py sound`, `python make.py look`, and read the pictures.
9. **Render and check:** `python make.py render`, `python make.py check --words`. Go through `references/review.md` before you call it finished.
10. **Hand over** the file, its length, what was checked, and what the user should listen for. Put the MP4 where they asked, under the name they asked for.

A change to one line later means: edit the text, record that line, `cut`, `voice`, `sound`, `look`, `render`, `check`. The timing of everything else follows by itself.

## What every video must have

| Part | What it is |
|---|---|
| First 5 seconds | Starts mid-action, no logo and no greeting. One strong feeling, then its opposite |
| Pace | 0.35 to 0.6 s between lines, about a second between two actions in the demo. `plan` prints PACE AND FRAMING: get it to "no problems found" |
| Voice | At least 10 dB above music and effects on every line. `sound` prints it per line |
| Product name | Said the way the user says it. Ask them how, then prove it with `voice` |
| Words | The same term in the voice, on the cards and in the app itself |
| Demo | Real screens, PC width, demo data, one action at a time, the result readable before the next step |
| Faces | Nothing crosses them: no sleeves, confetti, cards or pointer |
| End | Logo, name, one call to action, held for at least 1.5 s after the last word |

## Hard rules

- **Never open the product against live data.** Use a demo account, a local build with a stand-in server, or a throwaway database. Check where the project's settings point before starting it. Real names, amounts and emails never appear in the video.
- **The user's browser and accounts** (for example their ElevenLabs tab) only after they say yes in this conversation, one tab, closed at the end. See `references/voice.md`.
- **Spending credits or taking a voice slot:** say how much first.
- **Voices need the right to be used in ads.** Check the plan the user is on and tell them. Never imitate a real person's voice without their consent.
- **Claims and numbers** come from the user. If you had to invent one, mark it and ask.

## When something is off

| What you see or hear about | Cause and fix |
|---|---|
| "It feels too fast" | Lengthen `after`, `hold` and `settle` in `video.json`. Do not slow the voice down |
| "The voice has no feeling" | Direct it line by line with `mood`, record the emotional lines alone, compare takes. Never flatten levels yourself, the mix keeps loud lines loud |
| The product name sounds wrong | Change its spelling for the voice in `say`, never on screen. Test several, `voice` ranks them |
| A word is cut off | `cut` and `voice` report it. Move the times in `audio/takes.json` |
| Words drowned by an effect | Put loud effects at least 0.2 s before the word, not on it |
| An arm jumps between two frames | Use `swing()` for that move and look at `python make.py strip <a> <b>` |
| The demo cannot be read | Capture a narrower window or zoom in. Move the camera so the value is clear of the card |
| "It looks like the last one" | Go back to the casting table. Change the people, place, colours, `music.key`, `seed` and `lead` |

## Files

- `references/casting.md`: from script to characters and voices
- `references/script.md`: structure, openings, length, when there is no script
- `references/voice.md`: making, choosing, recording and checking voices
- `references/video-json.md`: every field, and how times are written
- `references/scenes.md`: characters, acting, sets, titles, music and effects
- `references/demo.md`: capturing the product and laying out the demo
- `references/review.md`: the last look before delivery
