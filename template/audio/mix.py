# Voice + music + effects -> public/audio/mix.wav at -14 LUFS. The words always win: music ducks, and ducks further under any line that is still masked
import numpy as np, pyloudnorm as pyln, soundfile as sf
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import butter, sosfilt
from common import CLIPS, LINES, OUT, SR, fade, read, rms_db, stop
TL, REC = read('src/timeline.json'), read(LINES); DUR = TL['total']/TL['fps']; N = int(SR*DUR); GOAL, FLOOR = 12, 9
f = lambda x, c, k, o=2: sosfilt(butter(o, c, k, fs=SR, output='sos'), x)
X = {k: sf.read(f'{CLIPS}/{k}.wav')[0] for k in TL['voice']}; loud = {k: rms_db(x) for k, x in X.items()}; mid = {w: np.median([loud[k] for k in X if REC[k]['who'] == w]) for w in {REC[k]['who'] for k in X}}
v, span = np.zeros(N), {}
for k, at in TL['voice'].items():                                  # every speaker at the same level, but a shout stays louder than a sigh
    x = fade(X[k])*10**((-18.5-loud[k]+np.clip((loud[k]-mid[REC[k]['who']])*.5, -3, 2.5))/20); i = int(at*SR); j = min(N, i+len(x)); v[i:j] += x[:j-i]; span[k] = (i, j)
v = f(v, 85, 'high'); v = v+.10*f(v, [140, 260], 'band')+.10*f(v, 3200, 'high'); e = np.sqrt(f(v**2, 18, 'low', 1).clip(1e-9)); v *= np.where(e > .10, (e/.10)**-.45, 1)*1.7
t = np.arange(N)/SR; on = np.zeros(N)
for i, j in span.values(): on[max(0, i-int(.10*SR)):j+int(.05*SR)] = 1
talk = f(on, 4, 'low', 1).clip(0, 1); m, _ = sf.read(f'{OUT}/music.wav'); m = m[:N].copy(); lvl = np.full(N, .5)
for a, b, mood in TL['music']: lvl[int(a*SR):int(b*SR)] = {'bright': .70, 'upbeat': .46, 'warm': .46, 'tense': .52}.get(mood, .5)
for c in (0, 1): m[:, c] -= f(m[:, c], [800, 4500], 'band')*.6*talk     # leaves room where consonants live
m *= (lvl*(1-.60*talk))[:, None]; s = np.zeros((N, 2))
for name, a, b in TL['beds']:
    x, _ = sf.read(f'{OUT}/{name}.wav'); i, j = int(a*SR), min(N, int(b*SR)); x = np.resize(x, j-i)*.10*(1-.4*talk[i:j]); w = int(.2*SR); x[:w] *= np.linspace(0, 1, w); x[-w:] *= np.linspace(1, 0, w); s[i:j] += x[:, None]
for name, at, g in TL['sfx']: x, _ = sf.read(f'{OUT}/{name}.wav'); i = int(at*SR); j = min(N, i+len(x)); s[i:j] += (x[:j-i]*g*.55*(1-.35*talk[i:j]))[:, None]
rep, pull = {}, np.zeros(N)
for k, (i, j) in span.items():
    vo, bg = rms_db(v[i:j]), lambda g: rms_db((m[i:j]*g+s[i:j]).mean(1)); cut = next((d for d in np.arange(0, 15, .5) if vo-bg(10**(-d/20)) >= GOAL), 14.5); pull[max(0, i-int(.1*SR)):j] = np.maximum(pull[max(0, i-int(.1*SR)):j], cut); rep[k] = (vo-bg(1), cut, vo-bg(10**(-cut/20)))
m *= 10**(-uniform_filter1d(pull, int(.12*SR))/20)[:, None]; mix = np.stack([v, v], 1)+m+s; mt = pyln.Meter(SR); w = int(.004*SR)
for _ in range(3):                                                  # set the loudness, then a look-ahead limiter; repeated because each one moves the other
    mix *= 10**((-14-mt.integrated_loudness(mix))/20); g = np.minimum(1, .84/np.maximum(np.abs(mix).max(1), 1e-9)); mix *= uniform_filter1d(minimum_filter1d(g, 2*w+1), w)[:, None]
mix = mix.clip(-.86, .86); sf.write(f'{OUT}/mix.wav', mix, SR, subtype='PCM_16'); print(f'mix: {DUR:.1f} s, {mt.integrated_loudness(mix):.1f} LUFS, peak {np.abs(mix).max():.2f}')
print('voice above music and effects: '+'  '.join(f'{k} {x[2]:.0f} dB' for k, x in rep.items())); low = [k for k, x in rep.items() if x[2] < FLOOR]
if low: stop(f"the words of {', '.join(low)} are masked by effects. Lower the effects there or move them off the words")
