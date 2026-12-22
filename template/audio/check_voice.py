# Reads every clip back, alone, and compares it with the script. You cannot hear the voice, so this is how you know what was said.
# Also: how the product name sounds against look-alikes, cut words, loudness and pitch next to the same speaker's other lines, speed.
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel
from faster_whisper.tokenizer import Tokenizer
from common import CLIPS, LINES, SR, V, lines, load, match, read, rms_db, spoken, stop, write
REC = read(LINES) if __import__('os').path.exists(LINES) else stop('no clips yet. Run: python make.py guide, or python make.py cut'); lang = V['language'].split('-')[0]; name = V['product']['name']
model = WhisperModel(V.get('whisper', 'small'), device='cpu', compute_type='int8'); tk = Tokenizer(model.hf_tokenizer, model.model.is_multilingual, task='transcribe', language=lang if model.model.is_multilingual else None)
def pitch(x):
    x = x[::4]; r = SR//4; o = []; h = np.hanning(600); n = np.correlate(h, h, 'full')[599:]+1e-6
    for i in range(0, len(x)-600, 150):
        w = x[i:i+600]*h
        if np.sqrt((w**2).mean()) < .015: continue
        c = np.correlate(w, w, 'full')[599:]/n; lo, hi = r//380, r//75; k = c[lo:hi].argmax()+lo; near = [j for j in range(lo+1, hi-1) if c[j] > .88*c[k] and c[j] >= c[j-1] and c[j] >= c[j+1]]; k = near[0] if near else k
        if c[k] > .45*c[0]: o.append(r/k)
    return float(np.median(o)) if len(o) > 4 else None
def score(audio, texts):
    """How well the model believes each text was said: closer to 0 is better"""
    f = model.feature_extractor(np.pad(audio, (0, max(0, 480000-len(audio)))))[:, :3000]; enc = model.encode(f.astype('float32')); n = min(3000, len(audio)//160); out = {}
    for t in texts: r = model.model.align(enc, tk.sot_sequence, [tk.encode(' '+t)], [n])[0]; out[t] = float(np.log(np.maximum(r.text_token_probs, 1e-9)).sum())
    return out
rows, bad, look = [], [], []
for l in lines():
    k = l['id']
    if k not in REC: bad.append(f'{k}: not recorded'); continue
    path = f'{CLIPS}/{k}.wav'; x, _ = sf.read(path); a = load(path, 16000); seg = list(model.transcribe(a, language=lang, beam_size=5, word_timestamps=True, condition_on_previous_text=False)[0]); heard = ' '.join(s.text.strip() for s in seg); like = match(l['text'], heard)
    if REC[k]['source'] != 'guide' or not REC[k]['words']: REC[k]['words'] = [[w.word.strip(), round(float(w.start), 3), round(float(w.end-w.start), 3)] for s in seg for w in s.words]
    w = int(.01*SR); edge = max(rms_db(x[:w]), rms_db(x[-w:]))
    if edge > -45: bad.append(f'{k}: sound right at the edge of the clip ({edge:.0f} dB), a word may be cut')
    if like < .8: look.append(f"{k}: compare by eye\n      script: {l['text']}\n      heard:  {heard}")
    rows.append(dict(k=k, who=l['who'], mood=l.get('mood', ''), db=rms_db(x), f0=pitch(x), wps=len(l['text'].split())/(len(x)/SR), like=like, heard=heard))
    if name in l['text'] and V.get('confusions'):
        variants = {n: l['text'].replace(name, n) for n in [name, *V['confusions']]}; s = score(a, variants.values()); rank = sorted(variants, key=lambda n: -s[variants[n]]); print(f'{k}: the name sounds like', ' > '.join(f'{n} {s[variants[n]]:.1f}' for n in rank))
        if rank[0] != name: bad.append(f'{k}: "{name}" is heard as "{rank[0]}". Try another spelling in video.json > say, record again and compare')
write(LINES, REC, indent=1); print(f"\n{'line':6}{'speaker':12}{'mood':12}{'match':>6}{'dB':>6}{'Hz':>6}{'words/s':>9}  heard")
for r in rows:
    same = [q for q in rows if q['who'] == r['who']]; dbm = np.median([q['db'] for q in same]); fs = [q['f0'] for q in same if q['f0']]; jump = 12*np.log2(r['f0']/np.median(fs)) if r['f0'] and fs else 0
    note = ('  <- louder or softer than the rest' if abs(r['db']-dbm) > 7 else '')+(f'  <- pitch {jump:+.0f} semitones' if abs(jump) > 5 else ''); print(f"{r['k']:6}{r['who'][:11]:12}{r['mood'][:11]:12}{r['like']:6.0%}{r['db']:6.0f}{r['f0'] or 0:6.0f}{r['wps']:9.1f}  {r['heard']}{note}")
if look: print('\nThe words differ (numbers written as digits are fine):\n   '+'\n   '.join(look))
print('\nA jump in loudness or pitch is right for a strong emotion and wrong between two calm lines.')
if bad: stop('\n  '+'\n  '.join(bad))
print('Every clip is complete.')
