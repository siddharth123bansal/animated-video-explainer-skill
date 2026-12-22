# Animated explainer video skill

A Claude skill that turns your script into a finished vertical video (1080x1920 MP4) for any product: drawn characters, a voice for every speaker, original music and effects, and a demo of your real product.

Everything comes from **your script**. Claude reads who speaks, how they feel and where they are, then designs the characters, creates or chooses a voice for each one, and picks the place, colours and music. No character, voice or look is built in. The small sample inside `template/` is for a made-up product and is replaced every time.

## Install

Copy this folder, with its name unchanged, to one of these places:

- for all your projects: `~/.claude/skills/animated-video-explainer-skill/` (on Windows `C:\Users\<you>\.claude\skills\...`)
- for one project: `<project>/.claude/skills/animated-video-explainer-skill/`

You need Node.js 22 or newer, Python 3.12 or newer, Google Chrome, and a few GB of free space for each video project (including the speech model used for checking).

## Use

Start a new Claude Code session and give it your script:

> Make an animated explainer video for my product with this script: ...
> The product is at https://... and I have an ElevenLabs account.

Claude shows you a table of the characters and voices first. Say yes, or change them, before anything is recorded.

Have ready:

- the script, or the idea if you want Claude to write it
- a link or a local copy of the product with **demo data**, plus the logo
- how the product name is pronounced
- where the voices come from: an ElevenLabs account or key, your own recordings, or free draft voices

## Good to know

- Claude checks the voice by measuring and transcribing it, but it cannot hear acting. Listen before you publish.
- Whether a voice may be used in an ad depends on your plan with the voice provider. Check it before recording.
- Remotion, which renders the video, is free for individuals and small companies. Larger companies need a licence: https://www.remotion.dev/license

## What is inside

| | |
|---|---|
| `SKILL.md` | The steps and rules Claude follows |
| `references/` | Guides for casting, script, voice, scenes, demo and the final review |
| `template/` | The engine, copied for each new video. `python make.py` lists its commands |

## License

Copyright (c) 2026 Siddharth Bansal. All rights reserved. This is **not** open source.

You may install it unchanged and use it to make your own videos, which are yours. You may not change, share, re-upload or sell the skill, and contributions are not accepted. Full terms: [LICENSE](LICENSE).
