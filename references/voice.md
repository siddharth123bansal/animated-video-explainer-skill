# Voices

## Where they come from

Ask the user which they have. In order of how well the voice can fit the script:

1. **Made from a description** (ElevenLabs voice design). Needs an API key in `ELEVENLABS_API_KEY`, set by the user in their own terminal. Never ask for the key in chat and never write it to a file.
   - `python make.py eleven design <speaker>` makes three voices from `voice.describe`, in `audio/voices/`. It costs credits for the preview text.
   - The user listens and picks. `python make.py eleven keep <speaker> <1|2|3>` saves it (one voice slot) and writes its id into `video.json`.
   - `python make.py eleven record` records every line with its `mood` as a direction, one file per line. `record h3` repeats one.
2. **Chosen from a library.** `python make.py eleven find <words>` lists voices in the account; put the id in `voice.id`.
3. **The user's own browser tab**, when they have an account but no key. See below.
4. **Real people.** `python make.py script` writes `audio/script/<speaker>.txt`. They read it with a clear pause between lines and save the file in `audio/takes/`.
5. **Guide voices** (`python make.py guide`, choose with `python make.py guide list <language>`). Free, for timing the draft. They come from the read-aloud service of a browser, so do not publish with them.

**Licence:** whether a voice may be used in an ad depends on the user's plan at the time of recording. Look it up on the provider's pricing page and tell them before recording, not after.

## Directing

- `mood` is sent as a tag in front of the line: `excited`, `sad`, `whispers`, `surprised`, `annoyed`, `thoughtful`, `curious`, `sighs`, `laughs`, `exhales sharply`. One tag that fits beats three.
- Punctuation acts: "Twelve?!" is not "Twelve." Ellipses slow down, capitals push a word.
- Record the opening and every emotional line on their own, 2 or 3 takes. Calm explaining lines sound best together in one take.
- Real pauses come from the plan (`after`), not from the voice.

## The product name

1. Ask the user to write it the way it sounds, with a word that rhymes.
2. Put 4 to 6 look-alikes in `confusions`: how it could be misread.
3. Record it in a full sentence. `python make.py voice` ranks what it sounds like. If the name is not first, change the spelling in `say` and record again. Try another alphabet, a hyphen, one word against two.
4. Only the voice gets the odd spelling. Screen, cards and end card always show the real name.
5. Let the user hear it before you build on it.

## Cutting

`audio/takes.json` says which lines are in which file, in the order they are spoken. `python make.py cut` listens to each file and gives every phrase to the line it matches. When it reports a problem, set the times by hand for that file:

`{ "file": "owner.mp3", "lines": ["h1", "h3"], "cuts": { "h1": [0.41, 3.11], "h3": [3.99, 4.65] } }`

It prints where there is sound in the file. A line with a real recording is never overwritten by a guide voice.

## Checking

`python make.py voice` transcribes each clip alone and prints match, loudness, pitch and speed next to the same speaker's other lines. Read the "heard" column yourself: numbers may come back as digits, small words may differ, a missing or wrong word means a new take. If you join two takes in one line, their pitch and loudness must be close.

Then send the user 2 or 3 clips and ask: right person, right feeling, name right?

## The user's own browser tab

Only after a clear yes to exactly this. The user switches on remote debugging at `chrome://inspect/#remote-debugging`.

1. Run `node audio/browser/tab.mjs start` in the background. Chrome asks the user to allow it. It opens one new tab on elevenlabs.io and works only there.
2. `shot out/tab.jpg` and look before every click. Sites change, so find buttons by their text with `eval`, not by remembered positions. If a mouse click hangs, use `eval` with `element.click()`.
3. Note the voice that is selected now and the credits left. Tell the user what the recording will cost.
4. `downloads` sends files to `audio/takes/`. `fill audio/script/<speaker>.txt` puts the text in. Read the text back before generating: you pay for every try.
5. Put the user's voice selection back, then `close`. Remind them to switch remote debugging off.

If the tab asks for a login or a payment, stop and hand over to the user.
