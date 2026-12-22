# Original score and sound effects, fully synthesised: no samples, no licences. Written from video.json > music and the moods in the timeline
import numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt
from common import OUT, SR, V, read
import os; os.makedirs(OUT, exist_ok=True)
TL = read('src/timeline.json'); M = V['music']; DUR = TL['total']/TL['fps']; N = int(DUR*SR); rng = np.random.default_rng(M.get('seed', 1)); LAST = TL['lastHit']
KEY = 48+['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].index({'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#'}.get(M['key'], M['key'])); KEY -= 12*(KEY > 54)
BPM = {'bright': 124, 'upbeat': 102, 'warm': 86, 'tense': 72} | M.get('bpm', {}); MAJOR, MINOR = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]
hz = lambda m: 440*2**((m-69)/12); T = lambda d: np.arange(int(d*SR))/SR; nz = lambda d: rng.normal(0, 1, int(d*SR))
def filt(x, f, kind='low', o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
def env(n, a, d): t = np.arange(n)/SR; return np.minimum(1, t/a)*np.exp(-np.maximum(0, t-a)/d)
def pluck(m, dur=1.4, bright=.5, decay=.996):
    n = int(dur*SR); L = int(SR/hz(m)); y = np.zeros(n); y[:L] = filt(rng.uniform(-1, 1, L), 1500+7000*bright)
    for i in range(L, n, L-1): s = np.arange(i, min(n, i+L-1)); y[s] = decay*.5*(y[s-L]+y[np.maximum(0, s-L+1)])
    return y*np.minimum(1, np.arange(n)/(.002*SR))*np.minimum(1, (n-np.arange(n))/(.05*SR))
def bell(m, dur=1.2): t = T(dur); return sum(a*np.sin(2*np.pi*hz(m)*r*t)*np.exp(-t/d) for r, a, d in [(1, 1, .5), (2, .35, .3), (3.01, .18, .16), (5.4, .08, .07)])*np.minimum(1, t/.002)
def marimba(m, dur=.9): t = T(dur); return sum(a*np.sin(2*np.pi*hz(m)*r*t)*np.exp(-t/d) for r, a, d in [(1, 1, .22), (3.93, .32, .06), (9.2, .10, .02)])*np.minimum(1, t/.0015)
def soft(m, dur=1.0): t = T(dur); f = hz(m)*(1+.004*np.sin(2*np.pi*5.2*t)*np.minimum(1, t/.3)); p = 2*np.pi*np.cumsum(f)/SR; return (np.sin(p)+.22*np.sin(2*p)+.07*np.sin(3*p))*np.minimum(1, t/.05)*np.minimum(1, (dur-t)/.18)*.6
LEAD = {'pluck': lambda m, d=.9: pluck(m, d, .9), 'bell': lambda m, d=.9: bell(m, d)*.6, 'marimba': lambda m, d=.9: marimba(m, d), 'soft': lambda m, d=.9: soft(m, min(d, .8))}[M.get('lead', 'pluck')]
def kick(): t = T(.32); return np.sin(2*np.pi*(48*t+102*.035*(1-np.exp(-t/.035))))*np.exp(-t/.11)
def clap(): t = T(.2); return filt(nz(.2), [900, 5200], 'band')*(sum(np.where(t >= d, np.exp(-(t-d)/.012), 0) for d in (0, .011, .022))+np.where(t >= .03, np.exp(-(t-.03)/.05), 0))*.5
def shaker(): n = int(.07*SR); return filt(nz(.07)[:n], 6500, 'high')*env(n, .012, .016)*.6
def hand(hi):
    t = T(.35)
    return (np.sin(2*np.pi*392*t)*np.exp(-t/.07)+.5*np.sin(2*np.pi*790*t)*np.exp(-t/.05)+.3*filt(nz(.35), 3000, 'high')*np.exp(-t/.006))*.8 if hi else np.sin(2*np.pi*(92*t+.84*(1-np.exp(-t/.06))))*np.exp(-t/.16)
def bass(m, d=.42): t = T(d); return (np.sin(2*np.pi*hz(m)*t)+.3*np.sin(4*np.pi*hz(m)*t))*env(len(t), .008, d*.5)
def add(buf, x, at, g=1, pan=0):
    i = int(at*SR); j = min(len(buf), i+len(x))
    if j > i >= 0: buf[i:j, 0] += x[:j-i]*g*np.cos((pan+1)*np.pi/4)*1.414; buf[i:j, 1] += x[:j-i]*g*np.sin((pan+1)*np.pi/4)*1.414
def reverb(x, secs=1.4, mix=.2):
    n = int(secs*SR); ir = np.stack([filt(rng.normal(0, 1, n), 5000)*np.exp(-np.arange(n)/SR/(secs/5)) for _ in 'LR'], 1); ir /= np.sqrt((ir**2).sum(0)); return x+mix*np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1)
PROG = [[0, 4, 5, 3], [0, 5, 3, 4], [0, 3, 1, 4], [5, 3, 0, 4], [0, 2, 3, 4]][rng.integers(5)]                 # chords, as steps of the scale
deg = lambda d, sc, base: base+12*(d//7)+sc[d % 7]
def triad(d, sc, base): return [deg(d+i, sc, base) for i in (0, 2, 4)]
def tune(bars):
    """A two-bar idea, answered and repeated, always resting on notes of the chord"""
    rhythm = [np.array(r) for r in ([1, 0, 1, 1, 0, 1, 1, 0], [1, 0, 0, 1, 1, 0, 1, 1], [1, 1, 0, 1, 0, 1, 1, 0], [0, 1, 1, 0, 1, 1, 0, 1])]; a, b = rng.permutation(4)[:2]; moves = rng.choice([-1, 1, 2, -2, 1], 16); out = []
    for bar in range(bars):
        c = PROG[bar % 4]; r = rhythm[a if bar % 4 != 3 else b]; d = c+7+(2 if bar % 2 else 0); row = []
        for e in range(8):
            if e in (0, 4): d = min((c+7+i for i in (0, 2, 4)), key=lambda q: abs(q-d))
            elif r[e]: d = int(np.clip(d+moves[(bar % 2)*8+e], 5, 13))
            row.append(d if r[e] else None)
        out.append(row)
    return out
def compose(mood, a, b, last):
    B = np.zeros((N, 2)); L = b-a
    if mood == 'tense':
        t = T(L); q = 60/BPM['tense']
        for m, g, p in [(KEY-12, .30, -.2), (KEY-12+.07, .26, .3), (KEY-5, .13, .1), (KEY, .07, -.4)]:
            ph = 2*np.pi*hz(m)*t; add(B, (np.sin(ph)+.35*np.sin(2*ph)+.12*np.sin(3*ph))*(.75+.25*np.sin(2*np.pi*.11*t+m))*g*np.minimum(1, t/1.2), a, .55, p)
        d = 7
        for i in range(int(L/q)):
            add(B, kick(), a+i*q, .34); add(B, kick(), a+i*q+.22, .19)
            if i % 3 != 2: d = int(np.clip(d+rng.choice([-2, -1, 1, 2]), 4, 11)); m = deg(d, MINOR, KEY); add(B, pluck(m, 2.2, .25), a+i*q, .42, .35*np.sin(i)); add(B, pluck(m-12, 2.2, .1), a+i*q, .22)
        for i, s in enumerate(np.arange(max(a, b-2.6), b-.05, .15)): add(B, pluck(KEY+24+i % 2, .16, .7), s, .04+.01*i, .5*(-1)**i)
        return reverb(B, 2.2, .35)
    q = 60/BPM[mood]; beats = max(1, round(L/q)) if mood == 'bright' else max(4, 4*round(L/q/4)); q = L/beats; bars = -(-beats//4); mel = tune(bars); perc = M.get('percussion', 'kit')
    for i in range(beats):
        bar, p = divmod(i, 4); s = a+i*q; c = PROG[bar % 4]; root = deg(c, MAJOR, KEY-12 if KEY > 50 else KEY); ch = triad(c, MAJOR, KEY+12); full = bar >= 1 or mood == 'bright'; sing = mood != 'upbeat' or (full and (bar//4) % 2 == 0) or bar >= bars-4
        if mood == 'warm':
            if p == 0: [add(B, soft(m, 4*q*.98)*.7, s, .16, -.4+.4*k) for k, m in enumerate(ch)]
            add(B, bass(root, .6), s, .24*(p in (0, 2))); perc != 'none' and add(B, shaker(), s+q/2, .13, .4); perc == 'hand' and add(B, hand(p % 2 == 1), s, .16, -.25)
        else:
            if perc == 'kit' or mood == 'bright': add(B, kick(), s, .55 if p % 2 == 0 or mood == 'bright' else .3); p % 2 and add(B, clap(), s, .30 if full else .18)
            if perc == 'hand': [add(B, hand(h), s+o*q, .20 if h else .34, -.25) for o, h in (((0, 0), (.75, 1)) if p in (0, 2) else ((.5, 1), (.75, 1) if p == 3 else (0, 1)))]
            if perc != 'none': [add(B, shaker(), s+h*q/2, .16+.08*h, .4) for h in (0, 1)]
            add(B, bass(root if p < 3 else root-5), s+(q/2 if p == 1 and mood == 'upbeat' else 0), .34)
            for h in (0, 1):
                if (p*2+h) in (0, 3, 6) or mood == 'bright' and h: [add(B, pluck(m, .7, .55), s+h*q/2+k*.007, .16, -.35+.35*k) for k, m in enumerate(ch)]
        for h in (0, 1):
            d = mel[bar][p*2+h]
            if d is not None and sing and (mood != 'warm' or h == 0): m = deg(d, MAJOR, KEY+12); add(B, LEAD(m), s+h*q/2, .30, .25); mood == 'bright' and add(B, bell(m+12, .4), s+h*q/2, .05, .5)
    if last:
        for k, m in enumerate([KEY-12, KEY, KEY+7, KEY+12, KEY+16, KEY+19, KEY+24]): add(B, pluck(m, 1.8, .7, .9955), b+k*.012, .34, -.4+.13*k)
        add(B, kick(), b, .7); add(B, bell(KEY+36, 1.1), b, .10)
    return reverb(B, 1.1, .15)
m = np.zeros((N, 2)); R = [list(r) for r in TL['music']]; sounding = [i for i, r in enumerate(R) if r[2] != 'silence']; GAIN = {'bright': .95, 'upbeat': .9, 'warm': 1.0, 'tense': 1.0}
for i in sounding:
    a, b, mood = R[i]; last = i == sounding[-1] and i == len(R)-1 and mood != 'tense'; b = LAST if last else b
    if b-a < .3: continue
    x = compose(mood, a, b, last)*GAIN[mood]; x[:int(a*SR)] = 0
    if not last: e = int(b*SR); w = int((.012 if i+1 < len(R) and R[i+1][2] == 'silence' else .25)*SR); x[e:] = 0; x[e-w:e] *= np.linspace(1, 0, w)[:, None]
    m += x
fd = int(.12*SR); m[-fd:] *= np.linspace(1, 0, fd)[:, None]; m = np.tanh(m*1.15); sf.write(f'{OUT}/music.wav', m/max(1e-6, np.abs(m).max())*.8, SR); print('music:', ' | '.join(f'{r[2]} {r[0]:.1f}-{r[1]:.1f}' for r in R), '| key', M['key'], '| chords', [d+1 for d in PROG])
# ---- effects
def save(name, x, peak=.8): x = np.asarray(x, float); sf.write(f'{OUT}/{name}.wav', x/np.abs(x).max()*peak, SR)
def sines(d, parts): t = T(d); return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/q) for f, a, q in parts)
def thud(f, d, dec): t = T(d); return np.sin(2*np.pi*f*t)*np.exp(-t/dec)+.5*filt(nz(d), 900)*np.exp(-t/(dec*.5))
t = T(.30); sp = 4.2*np.cos(2*np.pi*t/.17)*np.exp(-t/.16); save('scratch', (.8*np.sin(2*np.pi*np.cumsum(420*sp)/SR)*.5+.7*filt(nz(.30), [900, 5200], 'band')*np.abs(sp)/4.2)*np.minimum(1, (.30-t)/.03), .7)
t = T(.35); save('pop', filt(nz(.35), [500, 6000], 'band')*np.exp(-t/.035)+.7*np.sin(2*np.pi*(180*t+5.2*(1-np.exp(-t/.02))))*np.exp(-t/.05), .7)
t = T(1.0); x = sines(1.0, [(2093, 1, .22), (2637, .8, .26), (4186, .35, .12)]); y = np.zeros_like(x); o = int(.10*SR); y[o:] = x[:-o]; save('kaching', .45*x+y+.6*filt(nz(1.0), [2500, 8000], 'band')*np.exp(-t/.012), .6)
t = T(1.6); save('boom', np.tanh(2.2*np.sin(2*np.pi*(36*t+4.5*(1-np.exp(-t/.09))))*np.exp(-t/.42))+.25*filt(nz(1.6), 700)*np.exp(-t/.06))
x = np.zeros(int(1.0*SR))
for _ in range(16): i, n = int(rng.uniform(0, .88)*SR), int(rng.uniform(.03, .11)*SR); x[i:i+n] += filt(rng.normal(0, 1, n), [1200, 7000], 'band')*np.hanning(n)*rng.uniform(.3, 1)
save('paper', x); t = T(1.0); save('hangup', filt(np.sin(2*np.pi*425*t)*((t % .33) < .2)*(t < .9), 2500), .5)
t = T(.5); save('ping', np.sin(2*np.pi*1175*t)*np.exp(-t/.05)+np.where(t > .09, np.sin(2*np.pi*1568*t)*np.exp(-(t-.09).clip(0)/.10), 0), .6)
save('tick', sines(.6, [(1568, 1, .10), (2349, .7, .14), (3136, .2, .05)])*np.minimum(1, T(.6)/.002), .7)
t = T(.05); save('click', filt(nz(.05), [1500, 8000], 'band')*np.exp(-t/.004)+.6*np.sin(2*np.pi*320*t)*np.exp(-t/.01), .7); save('thud', thud(82, .4, .09)); save('step', thud(82, .16, .035), .7)
x = np.zeros(int(.75*SR)); q = filt(nz(.4), [180, 1200], 'band')*np.hanning(int(.4*SR)); x[:len(q)] += q*.6; h = thud(105, .33, .06); i = int(.38*SR); x[i:i+len(h)] += h*1.3; save('drawer', x)
save('clink', sines(1.1, [(2790, 1, .16), (4410, .6, .11), (6230, .4, .07), (7950, .2, .04)]), .6); t = T(.5); save('whoosh', filt(nz(.5), [350, 2600], 'band')*np.sin(np.pi*t/.5)**2.2, .7)
t = T(8); save('room', .35*np.sin(2*np.pi*100*t)+.15*np.sin(2*np.pi*200*t)+filt(nz(8), 420)*1.1, .5); save('street', filt(nz(8), 380)*(1+.4*np.sin(2*np.pi*.375*t))+.10*sum(np.sin(2*np.pi*f*t) for f in (415, 520))*(((t % 4) > 1)&((t % 4) < 1.22)|((t % 4) > 1.32)&((t % 4) < 1.6)), .5)
