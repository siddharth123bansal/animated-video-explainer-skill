# Cuts recordings into one clip per line, following audio/takes.json: [{"file": "owner.mp3", "lines": ["h1", "h3"], "cuts": {"h3": [4.10, 5.25]}}]
# It listens to the take and gives every phrase to the line it matches, so a pause inside a line does not matter. "cuts" (seconds in the file, for every line of the take) overrides it.
import os
import numpy as np, soundfile as sf
from common import CLIPS, LINES, SR, V, fade, lines, load, read, rms_db, spoken, stop, write, match
T = read('audio/takes.json', []) or stop('no audio/takes.json. Run: python make.py script'); L = {l['id']: l for l in lines()}; model = None; have = read(LINES, {}); os.makedirs(CLIPS, exist_ok=True); bad = []; H = int(.01*SR)
for t in T:
    path = f"audio/takes/{t['file']}"
    if not os.path.exists(path): print('not recorded yet:', path, '->', ', '.join(t['lines'])); continue
    if gone := [k for k in t['lines'] if k not in L]: stop(f"{t['file']}: {', '.join(gone)} is not in video.json")
    x = load(path); n = len(x)//H; lv = np.array([rms_db(x[i*H:(i+1)*H]) for i in range(n)]); top = np.percentile(lv, 95); on = lv > max(-48, top-34)
    runs, a = [], None                                     # stretches of sound; gaps under 0.12 s belong to the same word
    for i, v in enumerate([*on, False]):
        if v and a is None: a = i
        if not v and a is not None: runs.append([a, i]); a = None
    joined = [r for r in runs if r[1]-r[0] > 2][:1]
    for r in runs:
        if r[1]-r[0] <= 2 or r is joined[0]: continue
        if r[0]-joined[-1][1] < 12: joined[-1][1] = r[1]
        else: joined.append(r)
    print(f"\n{t['file']}  {len(x)/SR:.1f} s, sound at: "+'  '.join(f'{a/100:.2f}-{b/100:.2f}' for a, b in joined)); names = t['lines']
    if t.get('cuts'):
        if miss := [i for i in names if i not in t['cuts']]: bad.append(f"{t['file']}: give \"cuts\" for every line of this take, still missing: {', '.join(miss)}"); continue
        where = {k: tuple(t['cuts'][k]) for k in names}
    elif len(joined) < len(names): bad.append(f"{t['file']}: {len(names)} lines but only {len(joined)} separate phrases. Give the times in \"cuts\""); continue
    elif len(names) == 1: where = {names[0]: (joined[0][0]/100, joined[-1][1]/100)}
    else:
        if model is None:
            from faster_whisper import WhisperModel
            model = WhisperModel(V.get('whisper', 'small'), device='cpu', compute_type='int8')
        words = [w for g in model.transcribe(load(path, 16000), language=V['language'].split('-')[0], beam_size=5, word_timestamps=True)[0] for w in g.words]; said = ['' for _ in joined]
        for w in words: c = (w.start+w.end)*50; said[min(range(len(joined)), key=lambda i: max(joined[i][0]-c, c-joined[i][1], 0))] += w.word
        fit = lambda k, a, b: match(L[k]['text'], ''.join(said[a:b])); m = len(joined); best = {(0, 0): (0.0, [])}
        for q, k in enumerate(names):                      # every phrase goes to exactly one line, in order: keep the split that matches the script best
            for e in range(q+1, m+1):
                o = [(best[q, a][0]+fit(k, a, e)*len(L[k]['text'])+(.002*(joined[a][0]-joined[a-1][1]) if a else 0), best[q, a][1]+[(a, e)]) for a in range(q, e) if (q, a) in best]
                if o: best[q+1, e] = max(o, key=lambda v: v[0])
        where = {k: (joined[a][0]/100, joined[e-1][1]/100) for k, (a, e) in zip(names, best[len(names), m][1])}
        for k, (a, e) in zip(names, best[len(names), m][1]):
            if fit(k, a, e) < .5: bad.append(f"{k}: this part of the take does not sound like the line. Heard: {''.join(said[a:e]).strip() or '(nothing)'}")
    for k, (s, e) in where.items():
        i, j = max(0, int((s-.04)*SR)), min(len(x), int((e+.08)*SR)); c = x[i:j]; w = int(.015*SR); edge = [rms_db(c[:w]), rms_db(c[-w:])]
        if max(edge) > -42: bad.append(f'{k}: speech at the edge of the clip ({edge[0]:.0f} / {edge[1]:.0f} dB). A word is cut: move the times')
        c = fade(c); sf.write(f'{CLIPS}/{k}.wav', c, SR); have[k] = dict(text=L[k]['text'], said=spoken(L[k]['text']), who=L[k]['who'], source=t['file'], dur=round(len(c)/SR, 3), words=[]); print(f"   {k:6} {s:6.2f} - {e:6.2f}  {L[k]['text']}")
write(LINES, {k: have[k] for k in L if k in have}, indent=1); miss = [k for k in L if k not in have or have[k]['source'] == 'guide']
print('\nstill without a real recording:', ', '.join(miss) or 'none')
if bad: stop('\n  '+'\n  '.join(bad))
print('Next: python make.py voice   (reads every clip back and compares it with the script)')
