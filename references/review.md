# Before you call it finished

Numbers first: `python make.py voice`, `sound`, `render` and `check --words` all end without STOP or PROBLEM, and `plan` prints "no problems found".

Then look, with `python make.py look`, `look <seconds>` and `strip <a> <b>`:

- [ ] First frame: something is happening and it is not a logo
- [ ] The people match the casting table in every scene, and match each other in size
- [ ] Nothing crosses a face. No limb jumps in `strip` across every raise, turn and scene change
- [ ] Eyes look at what is talked about
- [ ] Every number and word on screen is complete, spelled as in the app, and long enough to read twice
- [ ] The pointer rests beside the value, never on it
- [ ] Demo screens hold no real names, amounts, emails or keys
- [ ] The end card has the right logo, name and address, and the address opens
- [ ] Nothing of the template's sample is left: `grep -ri "acme" video.json src capture` finds nothing

Then be plain with the user: what was measured, what you could not judge (the acting of the voice, the name to a native ear), and 2 or 3 moments to listen to, with their times. If a voice is still a guide voice, say so first.
