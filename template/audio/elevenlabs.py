# Optional: ElevenLabs over its API. The key comes from the environment variable ELEVENLABS_API_KEY and is never written to a file.
#   design <speaker>             three new voices made from the speaker's voice.describe  -> audio/voices/<speaker>_1..3.mp3
#   keep <speaker> <1|2|3>       saves that one to the account and writes its id into video.json (uses one voice slot)
#   find <words>                 voices already in the account
#   record [speaker|line ...]    records the lines -> audio/takes/<line>.mp3 and updates audio/takes.json
import base64, json, os, sys, urllib.error, urllib.parse, urllib.request
from common import V, lines, read, spoken, stop, write
KEY = os.environ.get('ELEVENLABS_API_KEY') or stop('set ELEVENLABS_API_KEY first'); cmd, *a = sys.argv[1:] or stop('design | keep | find | record')
def call(path, body=None):
    q = urllib.request.Request('https://api.elevenlabs.io'+path, json.dumps(body).encode() if body else None, {'xi-api-key': KEY, 'Content-Type': 'application/json'})
    try: return urllib.request.urlopen(q, timeout=180).read()
    except urllib.error.HTTPError as e: stop(f'ElevenLabs answered {e.code}: {e.read().decode(errors="replace")[:400]}')
def speaker(w): return V['cast'][w]['voice'] if w in V['cast'] else stop(f'no speaker "{w}" in video.json > cast')
if cmd == 'design':
    v = speaker(a[0]); text = ' '.join(spoken(l['text']) for l in lines() if l['who'] == a[0]); body = dict(voice_description=v['describe'], model_id=v.get('designModel', 'eleven_ttv_v3'))
    body |= dict(text=text[:1000]) if len(text) >= 100 else dict(auto_generate_text=True)       # the preview text must be 100 to 1000 characters
    r = json.loads(call('/v1/text-to-voice/design?output_format=mp3_44100_128', body)); os.makedirs('audio/voices', exist_ok=True)
    for i, p in enumerate(r['previews'], 1):
        with open(f'audio/voices/{a[0]}_{i}.mp3', 'wb') as f: f.write(base64.b64decode(p['audio_base_64']))
    write(f'audio/voices/{a[0]}.json', [p['generated_voice_id'] for p in r['previews']]); print(f"{len(r['previews'])} voices in audio/voices/. Let the user listen and choose, then: python make.py eleven keep {a[0]} <number>")
elif cmd == 'keep':
    v = speaker(a[0]); name = f"{V['product']['name']} {a[0]}"; r = json.loads(call('/v1/text-to-voice', dict(voice_name=name, voice_description=v['describe'], generated_voice_id=read(f'audio/voices/{a[0]}.json')[int(a[1])-1])))
    v['id'], v['name'] = r['voice_id'], name; write('video.json', V, indent=2); print('saved as', name, '->', r['voice_id'])
elif cmd == 'find':
    for v in json.loads(call('/v2/voices?page_size=30&search='+urllib.parse.quote(' '.join(a))))['voices']: print(v['voice_id'], v['name'], v.get('labels') or '')
elif cmd == 'record':
    L = [l for l in lines() if not a or l['who'] in a or l['id'] in a] or stop('no such speaker or line'); T = [dict(t, lines=[i for i in t['lines'] if i not in {l['id'] for l in L}]) for t in read('audio/takes.json', [])]; os.makedirs('audio/takes', exist_ok=True)
    if m := sorted({l['who'] for l in L if not speaker(l['who']).get('id')}): stop(f"no voice.id for: {', '.join(m)}. Use design + keep, or find")
    for l in L:
        v = speaker(l['who']); body = dict(text=(f"[{l['mood']}] " if l.get('mood') else '')+spoken(l['text']), model_id=v.get('model', 'eleven_v3'), language_code=V['language'].split('-')[0]) | ({'voice_settings': v['settings']} if v.get('settings') else {})
        with open(f"audio/takes/{l['id']}.mp3", 'wb') as f: f.write(call(f"/v1/text-to-speech/{v['id']}?output_format=mp3_44100_128", body))
        print(l['id'], l['who'], l['text'])
    write('audio/takes.json', [t for t in T if t['lines']]+[dict(file=f"{l['id']}.mp3", lines=[l['id']]) for l in L], indent=1); print('Next: python make.py cut')
else: stop('design | keep | find | record')
