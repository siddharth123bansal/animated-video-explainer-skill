# The product demo

## Safe screens first

1. Find out what the product talks to: read its settings files before you start it. If any address is a live server or database, do not start that part.
2. Use, in this order: a demo account the user gives you, a local build with a small stand-in server that answers with made-up data, or screenshots from the user.
3. Demo data looks real and belongs to nobody: plausible names, round but believable amounts, today's dates.
4. Fix what would embarrass the user on screen (an overlapping label, a wrong order in a table) in the product if they want that, or tell them.

A website with no app: capture its real pages the same way and point at the parts that matter. A physical product: draw it in a `scene`, no demo kind needed.

## Capture

`capture/steps.json` drives an empty Chrome:

```json
{ "url": "http://localhost:5173", "size": [1280, 1357], "allow": ["fonts.googleapis.com", "fonts.gstatic.com"],
  "steps": [
    { "goto": "/orders", "waitFor": "table", "shot": "list", "boxes": { "new": "text=New order", "table": "table" } },
    { "click": "text=New order", "waitFor": "form", "shot": "form", "boxes": { "customer": "#customer", "save": "text=Save" } },
    { "fill": ["#customer", "Asha Stores"], "shot": "filled" } ] }
```

Each step can `goto`, `css`, `eval`, `click`, `fill`, `press`, `select`, `waitFor`, `wait` and then `shot`. `boxes` name the things the demo will point at. Other hosts are blocked and listed.

- PC layout, not the squeezed phone layout. The window of the video is 1000x1060, so a `size` with that shape fills it: 1280x1357, 1100x1166. Narrower is easier to read, as long as the PC layout stays.
- One screenshot for every state: before, menu open, chosen, saved. Hide the text cursor, toasts and scrollbars with `css`.
- Look at every picture before you use it.

## Steps that can be followed

Say it, move the camera, click, show the result, wait. The plan does this spacing. What you decide:

- 3 to 5 steps, one result each, 20 to 35 s in all.
- `card` says what to look at in 1 to 3 words, or shows the number before and after.
- The result gets a `ring` and stays for at least 1.5 s.
- `chips` are the promises of the script. Each is ticked when it has been shown, not when it is announced.
- The words on cards are the words in the app and in the voice.

`python make.py plan` warns when a target is outside the picture, hidden by the card, too small to read, or too soon after the last action. Fix every warning, then look at the pictures: crops through a label or a column are only visible there.
