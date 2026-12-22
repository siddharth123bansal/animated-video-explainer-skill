# Checks the finished file itself: check_video.py out/<name>.mp4
import sys
import av, numpy as np, pyloudnorm as pl, soundfile as sf
sys.path.insert(0, 'audio')
from common import FPS, OUT, SR, V, lines, load, match, read, rms_db
f = sys.argv[1]; TL = read('src/timeline.json'); bad = []; ok = lambda c, m: (print(('ok    ' if c else 'PROBLEM ')+m), c or bad.append(m))
with av.open(f) as c:
    v = c.streams.video[0]; v.codec_context.thread_type = 'AUTO'; prev, run, still, n, dark = None, 0, [], 0, []
    for i, fr in enumerate(c.decode(v)):
        g = fr.reformat(90, 160, 'gray').to_ndarray().astype(float); n += 1; run = run+1 if prev is not None and abs(g-prev).mean() < .01 else 0; run == 12 and still.append(round((i-12)/FPS, 2)); g.std() < 3 and dark.append(round(i/FPS, 2)); prev = g
    size = (v.codec_context.width, v.codec_context.height); fps = float(v.average_rate)
ok(size == (1080, 1920) and abs(fps-FPS) < .01, f'{size[0]}x{size[1]} at {fps:g} frames a second'); ok(n == TL['total'], f"{n} frames, planned {TL['total']}"); ok(not dark, f'no blank frames {dark[:6] or ""}'); ok(not still, f'no frozen picture {still[:6] or ""}')
with av.open(f) as c:
    rs = av.AudioResampler(format='fltp', layout='stereo', rate=SR); o = [x.to_ndarray() for fr in c.decode(audio=0) for x in rs.resample(fr)]; o += [x.to_ndarray() for x in rs.resample(None)]
y = np.concatenate(o, 1).T; m, _ = sf.read(f'{OUT}/mix.wav'); L = pl.Meter(SR).integrated_loudness(y); ok(-15 < L < -13, f'loudness {L:.1f} LUFS (target -14)'); ok(np.abs(y).max() < .99, f'peak {np.abs(y).max():.2f}'); off = []
for t in np.linspace(1, len(m)/SR-5, 4):
    a = int(t*SR); p, q = m[a:a+4*SR].mean(1), y[max(0, a-4800):a+4*SR+4800].mean(1); k = np.fft.irfft(np.fft.rfft(q, 2*len(q))*np.conj(np.fft.rfft(p, 2*len(q))))[:9601]; off.append((int(k.argmax())-min(a, 4800))/48)
ok(max(map(abs, off)) < 45, 'sound and picture in step, offsets '+', '.join(f'{x:.1f}' for x in off)+' ms')
if '--words' in sys.argv:
    from faster_whisper import WhisperModel
    w = WhisperModel(V.get('whisper', 'small'), device='cpu', compute_type='int8'); a = load(f, 16000); T = {l['id']: l['text'] for l in lines()}; order = sorted(TL['voice'], key=TL['voice'].get); print('\nheard in the finished file, music included:')
    for i, k in enumerate(order):
        s = TL['voice'][k]; e = TL['voice'][order[i+1]] if i+1 < len(order) else len(a)/16000; h = ' '.join(x.text.strip() for x in w.transcribe(a[int(max(0, s-.05)*16000):int((e-.05)*16000)], language=V['language'].split('-')[0], beam_size=5)[0]); r = match(T[k], h); print(f"  {k:6}{r:5.0%}  {h}"+(f'     <- script: {T[k]}' if r < .8 else ''))
print('\nRESULT:', 'all checks passed' if not bad else f'{len(bad)} problem(s)'); sys.exit(bool(bad))
