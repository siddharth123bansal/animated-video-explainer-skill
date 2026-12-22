# Free stand-in voices for timing the pictures: guide_voice.py [--all] | guide_voice.py list <language, e.g. en or hi-IN>
# It uses the read-aloud service of Microsoft Edge. Treat these voices as a draft: record the real voices before publishing.
import asyncio, io, os, sys
import edge_tts, numpy as np, soundfile as sf
from common import CLIPS, LINES, SR, V, fade, lines, load, read, spoken, stop, write
async def show(lang):
    for v in await edge_tts.list_voices():
        if v['Locale'].lower().startswith(lang.lower()): print(f"{v['ShortName']:36} {v['Gender']:8}", ', '.join(v.get('VoiceTag', {}).get('VoicePersonalities', [])))
async def say(sem, l):
    v = V['cast'][l['who']]['voice']
    if not v.get('guide'): stop(f"{l['who']} has no voice.guide. Choose one with: python make.py guide list {V['language']}")
    for i in range(5):
        try:
            async with sem:
                buf, words = b'', []
                async for m in edge_tts.Communicate(spoken(l['text']), v['guide'], rate=v.get('rate', '+0%'), pitch=v.get('pitch', '+0Hz'), boundary='WordBoundary').stream():
                    if m['type'] == 'audio': buf += m['data']
                    elif m['type'] == 'WordBoundary': words.append([m['text'], m['offset']/1e7, m['duration']/1e7])
            break
        except Exception as e:
            err = e; await asyncio.sleep(1.5*(i+1))
    else: raise err
    x = load(io.BytesIO(buf)); n = int(.01*SR); e = np.sqrt(np.convolve(x**2, np.ones(n)/n, 'same')); on = np.where(e > .008)[0]; a, b = max(0, on[0]-int(.03*SR)), min(len(x), on[-1]+int(.07*SR))
    x = fade(x[a:b]); sf.write(f"{CLIPS}/{l['id']}.wav", x, SR)
    return l['id'], dict(text=l['text'], said=spoken(l['text']), who=l['who'], source='guide', dur=round(len(x)/SR, 3), words=[[w, round(o-a/SR, 3), round(d, 3)] for w, o, d in words])
async def main():
    os.makedirs(CLIPS, exist_ok=True); have = read(LINES, {}); keep = {} if '--all' in sys.argv else {k: v for k, v in have.items() if v['source'] != 'guide'}; sem = asyncio.Semaphore(3)
    have = keep | dict(await asyncio.gather(*[say(sem, l) for l in lines() if l['id'] not in keep])); write(LINES, {l['id']: have[l['id']] for l in lines()}, indent=1)
    print(f"{len(have)-len(keep)} guide lines made, {len(keep)} real recordings kept")
asyncio.run(show(sys.argv[2] if len(sys.argv) > 2 else V['language']) if 'list' in sys.argv else main())
