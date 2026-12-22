# Voice first: reads the recorded lines and lays the whole video out around them -> src/timeline.json
# Times in video.json are written as  <line>.<start|end|mid|loud>  <line>@<word>  <mark>  start  end , each with an optional +0.2 or -0.1 (seconds)
import re
from difflib import SequenceMatcher
import numpy as np, soundfile as sf
from common import CLIPS, FPS, LINES, MOODS, SFX, SR, V, lines, norm, read, spoken, stop, write
REC = read(LINES, {}); L = {l['id']: l for l in lines()}; TAIL, warn, t0, scenes, sfx, music, beds, voice = 18, [], 0.0, [], [], [], [], {}
for k, l in L.items():
    if k not in REC: stop(f'line {k} has no recording. Run: python make.py guide   (free stand-in voices)')
    r = REC[k]
    if r['who'] != l['who'] or r['said'] != spoken(l['text']): stop(f"line {k} was changed after it was recorded.\n  script:   {l['who']}: {spoken(l['text'])}\n  recorded: {r['who']}: {r['said']}\nRecord it again, or run python make.py guide if it is a guide voice")
WAVE = {k: sf.read(f'{CLIPS}/{k}.wav')[0] for k in L}; DUR = {k: len(x)/SR for k, x in WAVE.items()}
def level(x): w = SR//FPS; v = np.array([np.sqrt((x[i:i+w]**2).mean()) for i in range(0, max(1, len(x)-w), w)]); return np.clip(v/max(1e-6, np.percentile(v, 92)), 0, 1.1)
def word(k, w):
    ws = REC[k]['words'] or stop(f'line {k} has no word times yet. Run: python make.py voice'); hit = [x for x in ws if norm(w) in norm(x[0])]
    if not hit:                                            # the check may have written the word differently: take the same place in the line, or the most similar word
        mine = L[k]['text'].split(); at = [i for i, x in enumerate(mine) if norm(w) in norm(x)]
        if at and len(mine) == len(ws): hit = [ws[at[0]]]
        elif at: hit = [x for x in sorted(ws, key=lambda x: -SequenceMatcher(None, norm(w), norm(x[0])).ratio())[:1] if SequenceMatcher(None, norm(w), norm(x[0])).ratio() > .6]
    return hit[0][1] if hit else stop(f"\"{w}\" was not heard in line {k}. Heard: {' '.join(x[0] for x in ws)}. Use one of these, or {k}.mid")
def when(e, st, marks, length, line=None):
    """Seconds from the start of the scene"""
    if isinstance(e, (int, float)): return float(e)
    m = re.fullmatch(r'(.+?)([+-]\d*\.?\d+)?', e.strip()); a, d = m[1], float(m[2] or 0)
    if line and (a.startswith('@') or a in ('start', 'end', 'mid', 'loud')): a = line+(a if a[0] == '@' else '.'+a)
    if a in marks: return marks[a]+d
    if a in ('start', 'end'): return (0 if a == 'start' else length)+d
    k, sep, w = a.partition('@') if '@' in a else a.partition('.')
    if k not in st: stop(f'"{e}": there is no line or mark called "{k}" in this scene')
    if sep == '@': return st[k]+word(k, w)+d
    return st[k]+{'start': lambda: 0, 'end': lambda: DUR[k], 'mid': lambda: DUR[k]/2, 'loud': lambda: int(level(WAVE[k]).argmax())/FPS}.get(w, lambda: stop(f'"{e}": use start, end, mid, loud or @word'))()+d
# ---- the demo: one thing at a time, and everything the viewer must read stays clear of the card
WIN_W, WIN_H, BOX = 1000, 1060, read('public/app/boxes.json', {})
def demo(s, st):
    names = s['demo']['screens']; miss = [n for n in names if n not in BOX]
    if miss: stop(f"screens not captured: {', '.join(miss)}. Run: python make.py capture")
    def box(ref, now):
        if isinstance(ref, list): return ref
        scr, _, b = ref.rpartition('.')
        for n in ([scr] if scr else [now, *names]):
            if b in BOX[n]['boxes']: return BOX[n]['boxes'][b]
        stop(f"scene {s['id']}: no box \"{ref}\". Boxes on {now}: {', '.join(BOX[now]['boxes'])}")
    def cam(c, now, card, w=WIN_W, h=WIN_H):
        if isinstance(c, list) and len(c) == 3 and not isinstance(c[0], (list, dict)): return c
        if isinstance(c, list): return [cam(x, now, card, w, h) for x in c]
        page = BOX[now]; free = (720 if card else h)-20
        if c is None: z = w/page['w']; return [page['w']/2, h/2/z, round(z, 4)]
        x, y, bw, bh = box(c['on'], now); z = c.get('zoom') or max(w/page['w'], min(w/(bw*1.12), free/(bh*1.12), 1.5)); half = w/2/z
        cx = min(max(x+bw/2, half), page['w']-half) if half*2 < page['w'] else page['w']/2; cy = max(h/2/z, min(y+bh/2+(h-free)/2/z, page['h']-h/2/z+(h-free)/z)); return [round(cx, 1), round(cy, 1), round(z, 4)]
    def seen(what, b, c, card, step, over=0):
        if isinstance(c[0], list): return any(seen(what, b, q, card, step, over) for q in c)        # a moving camera: it must be visible at both ends
        x, y = (b[0]-c[0])*c[2]+WIN_W/2, (b[1]-c[1])*c[2]+WIN_H/2; x2, y2 = x+b[2]*c[2], y+b[3]*c[2]; low = (720 if card == 'other' else 775) if card else WIN_H
        if x < -over or x2 > WIN_W+over or y < -over: warn.append(f"demo step {step}: {what} is outside the picture (camera {c}). Move or widen the camera"); return True
        elif y2 > low+over: warn.append(f'demo step {step}: {what} is hidden behind the card. Zoom less, or point the camera lower'); return True
    out, t, now, first = [], 0.0, None, True
    for p in s['steps']:
        if p.get('gather'):
            begin = t; ln = p.get('line'); st.update({ln: begin+p.get('lead', .5)} if ln else {}); t = max(st[ln]+DUR[ln]+p.get('after', 1.0) if ln else 0, begin+p.get('min', 3.0))
            out.append(dict(id=p['id'], f=begin, end=t, acts=[], gather=[dict(screen=g['screen'], cam=cam(g.get('cam'), g['screen'], None, 488, 562)) for g in p['gather']])); sfx.append(['whoosh', t0+begin, .2]); continue
        begin, ln, card, before = t, p.get('line'), p.get('card'), now; now = p.get('screen', now)
        if first and not now: stop(f"demo step {p['id']} needs a \"screen\"")
        if ln: st[ln] = begin+(s.get('lead', .55) if first else p.get('lead', .55))
        c = cam(p.get('cam'), now, card); c1 = c if not isinstance(c[0], list) else c[-1]; moved = first or p.get('enter') or p.get('cam') or now != before
        acts, prev = [], None; soon = max(begin+(1.3 if first else 1.05 if moved else .4), st[ln]+.4 if ln else 0)
        if c1[2]*BOX[now].get('text', 16) < 15: warn.append(f"demo step {p['id']}: the app's text is {c1[2]*BOX[now].get('text', 16):.0f} px high in the video, too small on a phone. Zoom to {15/BOX[now].get('text', 16):.2f} or more, or capture a narrower window")
        for a in p.get('do', []):
            at = soon if prev is None else prev+a.get('wait', 1.05)
            if 'atLine' in a: at = max(at if prev is None else prev+.8, when(a['atLine'], st, {}, 0, ln))
            kind = 'step' if (card or {}).get('kind') == 'step' else 'other' if card else None; o = dict(f=at)
            for key in ('click', 'point'):
                if key in a: b = box(a[key], now); o[key] = [round(b[0]+b[2]/2, 1), round(b[1]+b[3]/2, 1)] if len(b) == 4 else b; len(b) == 4 and seen(f'"{a[key]}"', b, c, kind, p['id'], 12)
            if a.get('typed'): o['typed'] = a['typed']; now = a['typed'][-1]
            if a.get('screen'): o['screen'] = now = a['screen']
            if 'ring' in a: o['ring'] = box(a['ring'], now); seen(f'ring "{a["ring"]}"', o['ring'], c, kind, p['id'], 12)
            if 'delta' in a: d = a['delta']; b = box(d['on'], now); o['delta'] = dict(x=b[0]+b[2]+10, y=b[1]+b[3]/2-14, text=d['text']); seen(f'badge "{d["text"]}"', [o['delta']['x'], o['delta']['y'], 24+12*len(d['text']), 32], c, kind, p['id'])
            for key in ('color', 'chip', 'flip', 'card'):
                if key in a: o[key] = a[key]
            for n in [a.get('screen'), *a.get('typed', [])]:
                if n and n not in names: stop(f"demo step {p['id']}: screen \"{n}\" is not listed in demo.screens")
            if prev is not None and at-prev < .8: warn.append(f"demo step {p['id']}: two actions only {at-prev:.2f} s apart. Leave about a second")
            sfx.extend([[n, t0+at, g] for n, g, on in (('click', .75, 'click' in a), ('click', .4, 'typed' in a), ('tick', .55, 'chip' in a or 'flip' in a)) if on])
            prev = at+8*(len(a.get('typed', [1]))-1)/FPS; acts.append(o)
        t = max(st[ln]+DUR[ln]+p.get('after', .9) if ln else 0, (prev+p.get('settle', 1.5)) if prev else 0, begin+p.get('min', 2.4)); first or sfx.append(['whoosh', t0+begin, .16]); first = False
        out.append(dict(id=p['id'], f=begin, end=t, screen=p.get('screen'), enter=p.get('enter'), cam=c, card=card, acts=acts))
    for l in s['lines']:
        if l['id'] not in st: stop(f"line {l['id']} is not used by any demo step")
    fr = lambda x: round(x*FPS); [x.update(f=fr(x['f']), end=fr(x['end']), acts=[a | dict(f=fr(a['f'])) for a in x['acts']]) for x in out]
    return [{k: v for k, v in x.items() if v is not None} for x in out], t
for s in V['scenes']:
    st, steps, d = {}, None, None
    if s['kind'] == 'demo': steps, at = demo(s, st); d = dict(s['demo'], screens={n: dict(src=BOX[n]['src'], w=BOX[n]['w']) for n in s['demo']['screens']}); length = at+s.get('hold', .8)
    else:
        at = s.get('lead', .4)
        for l in s['lines']: st[l['id']] = at; at += DUR[l['id']]+l.get('after', .45)
        length = at+s.get('hold', .6)
    n = round(length*FPS); length = n/FPS; marks = {}
    for k, e in s.get('marks', {}).items(): marks[k] = when(e, st, marks, length)
    order = sorted(st, key=st.get); talk = {}
    for a, b in zip(order, order[1:]):
        gap = st[b]-st[a]-DUR[a]
        if gap < -.01: stop(f'lines {a} and {b} overlap by {-gap:.2f} s')
        if gap < .3: warn.append(f'only {gap:.2f} s between {a} and {b}: it will sound rushed. Use 0.35 to 0.6 s')
    for k in st:
        lv = level(WAVE[k]); i = round(st[k]*FPS); m = talk.setdefault(L[k]['who'], np.zeros(n+TAIL+4)); j = min(len(m), i+len(lv)); m[i:j] = np.maximum(m[i:j], lv[:j-i]); voice[k] = round(t0+st[k], 3)
        wps = len(L[k]['text'].split())/DUR[k]; wps > 3.6 and len(L[k]['text'].split()) > 3 and warn.append(f'{k} is spoken at {wps:.1f} words a second. Under 3.3 is comfortable')
    if s.get('in', 'none') not in ('none', 'cut'): sfx.append(['whoosh', max(0, t0-.1), .36])
    for name, e, g in s.get('sfx', []):
        if name not in SFX: stop(f"no effect \"{name}\". There are: {', '.join(SFX)}")
        sfx.append([name, max(0, t0+when(e, st, marks, length)), g])
    mm = s.get('music', 'silence'); mm = [[mm, 'start']] if isinstance(mm, str) else mm
    for mood, e in mm:
        if mood not in MOODS: stop(f"no music mood \"{mood}\". There are: {', '.join(MOODS)}")
        at = round(t0+when(e, st, marks, length), 3)
        if not music or music[-1][1] != mood: music.append([at, mood])
    if s.get('ambience'): beds.append([s['ambience'], round(t0, 3), round(t0+length, 3)])
    scenes.append(dict(id=s['id'], kind=s['kind'], **{'in': s.get('in', 'none')}, **{'from': round(t0*FPS)}, len=n, marks={k: round(v*FPS) for k, v in marks.items()}, lines={k: {'from': round(v*FPS), 'to': round((v+DUR[k])*FPS), 'who': L[k]['who']} for k, v in st.items()},
        talk={w: [round(float(q), 2) for q in np.convolve(np.pad(m, 1, 'edge'), [.22, .56, .22], 'valid')] for w, m in talk.items()}, **({'demo': d, 'steps': steps} if steps else {}))); t0 = round(t0*FPS+n)/FPS
total = round(t0*FPS); lastword = max(voice[k]+DUR[k] for k in voice)
regions = [[a, b, m] for (a, m), (b, _) in zip(music, music[1:]+[[t0, '']]) if b-a > .02]
write('src/timeline.json', dict(fps=FPS, total=total, tail=TAIL, scenes=scenes, voice=voice, sfx=sorted([[n, round(t, 3), g] for n, t, g in sfx], key=lambda x: x[1]), music=regions, beds=beds, lastHit=round(min(lastword+.35, t0-.8), 3)), separators=(',', ':'))
print(f'{t0:.1f} s, {len(L)} lines, '+('GUIDE VOICES (draft)' if any(REC[k]['source'] == 'guide' for k in L) else 'real recordings'))
for s in scenes:
    print(f"\n{s['id']:12} {s['from']/FPS:6.2f} s  for {s['len']/FPS:5.2f} s   "+'  '.join(f'{k} {v/FPS:.2f}' for k, v in s['marks'].items()))
    for k, l in s['lines'].items(): print(f"   {l['from']/FPS:6.2f} - {l['to']/FPS:5.2f}  {l['who']}: {L[k]['text']}")
    for x in s.get('steps', []): print(f"   step {x['id']:9} {x['f']/FPS:6.2f} - {x['end']/FPS:5.2f}  camera {x.get('cam', '')}  actions at {[round(a['f']/FPS, 2) for a in x['acts']]}")
print('\nIn the first 5 seconds: '+' / '.join(L[k]['text'] for k in voice if voice[k] < 5)); t0 > 90 and warn.append(f'{t0:.0f} s is long for a vertical ad')
print('\nPACE AND FRAMING: '+('\n  - '.join(['', *warn]) if warn else 'no problems found'))
