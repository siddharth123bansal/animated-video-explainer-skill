# Shared by all audio scripts. Run everything through make.py, from the project folder.
import json, os, re, sys, unicodedata
import numpy as np
SR, FPS = 48000, 30
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding='utf8')
CLIPS, OUT = 'audio/clips', 'public/audio'; LINES = f'{CLIPS}/lines.json'
def read(p, default=None):
    if default is not None and not os.path.exists(p): return default
    with open(p, encoding='utf8') as f: return json.load(f)
def write(p, x, **k):
    os.makedirs(os.path.dirname(p) or '.', exist_ok=True)
    with open(p, 'w', encoding='utf8') as f: json.dump(x, f, ensure_ascii=False, **k)
def stop(msg): print('STOP:', msg); sys.exit(1)
V = read('video.json')
def lines():
    """Every spoken line in order: {id, who, mood, text, scene}"""
    out = [dict(l, scene=s['id']) for s in V['scenes'] for l in s['lines']]; ids = [l['id'] for l in out]
    if len(set(ids)) != len(ids): stop('two lines share an id: '+', '.join(sorted({i for i in ids if ids.count(i) > 1})))
    for l in out:
        if l['who'] not in V['cast']: stop(f"line {l['id']} is spoken by \"{l['who']}\", who is not in video.json > cast")
        if not re.fullmatch(r'[A-Za-z]\w*', l['id']): stop(f"line id {l['id']!r}: use letters and digits only")
    return out
def spoken(text):
    """What the voice is given: video.json > say swaps a word for the spelling that is pronounced correctly"""
    for a, b in V.get('say', {}).items(): text = text.replace(a, b)
    return text
def load(f, r=SR):
    """Any audio file as mono float. ONE resampler for the whole file, flushed at the end: a new one per frame drops samples and every later cut drifts"""
    import av
    rs = av.AudioResampler(format='flt', layout='mono', rate=r); out = []
    with av.open(f) as c:
        for fr in c.decode(audio=0): out += [x.to_ndarray().ravel() for x in rs.resample(fr)]
    out += [x.to_ndarray().ravel() for x in rs.resample(None)]; return np.concatenate(out).astype('float32')
def rms_db(x): return 20*np.log10(np.sqrt(np.mean(np.square(x, dtype='float64')))+1e-9) if len(x) else -180.0
def fade(x, a=.008, b=.03):
    n, m = min(len(x)//2, int(a*SR)), min(len(x)//2, int(b*SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[len(x)-m:] *= np.linspace(1, 0, m); return x
def norm(t):
    """Letters, digits and vowel signs only, lower case: works for every script"""
    return ''.join(c for c in unicodedata.normalize('NFC', t).lower() if unicodedata.category(c)[0] in 'LMN')
def match(text, heard):
    """0..1: how well a transcript fits a line, written either as in the script or as given to the voice"""
    import difflib
    return max(difflib.SequenceMatcher(None, norm(t), norm(heard), autojunk=False).ratio() for t in (text, spoken(text)))
SFX = 'pop kaching scratch boom whoosh tick click ping thud paper drawer clink step hangup'.split()
MOODS = 'bright upbeat warm tense silence'.split()
