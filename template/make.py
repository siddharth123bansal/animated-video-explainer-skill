#!/usr/bin/env python3
"""python make.py <command>
  setup            install everything once (Node packages, Python packages, a browser for rendering)
  script           what each speaker has to record, in audio/script/
  guide [--all]    free stand-in voices          guide list <language>   the voices to choose from
  eleven <...>     ElevenLabs over its API: design | keep | find | record
  cut              recordings in audio/takes/ -> one clip per line
  voice            read every clip back and compare it with the script
  capture          screens of the product -> public/app/
  plan             lay the video out around the voice
  sound            plan + music + mix
  cast             picture of every character in every mood
  look [seconds]   pictures of the video: all scenes, or the seconds you name, e.g. look 0.5 2 3.4
  strip <a> <b>    every frame between two moments (up to 24), to catch jumps
  render           type check, then the finished video in out/
  check            check the finished file       check --words   also read the voice back from it
"""
import glob, json, os, shutil, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); WIN = os.name == 'nt'; PY = os.path.join(HERE, '.venv', *(('Scripts', 'python.exe') if WIN else ('bin', 'python')))
CACHE = os.path.join(HERE, '.cache'); TMP = os.path.join(CACHE, 'tmp'); os.makedirs(TMP, exist_ok=True)
ENV = dict(os.environ, TEMP=TMP, TMP=TMP, TMPDIR=TMP, PYTHONUTF8='1'); ENV.setdefault('HF_HOME', os.path.join(CACHE, 'hf'))    # big temporary files stay next to the project, not on the system disk
def run(*a):
    if shutil.which(a[0]) is None and not os.path.exists(a[0]): sys.exit(f'STOP: {a[0]} is not installed')
    r = subprocess.run([shutil.which(a[0]) or a[0], *map(str, a[1:])], env=ENV)
    if r.returncode: sys.exit(r.returncode)
def py(*a): run(PY if os.path.exists(PY) else sys.exit('STOP: run python make.py setup first'), *a)
def timeline(): return json.load(open('src/timeline.json', encoding='utf8')) if os.path.exists('src/timeline.json') else sys.exit('STOP: run python make.py plan first')
def shots(frames, name, cols, scale='0.34', comp='Video'):
    d = f'out/{name}'; shutil.rmtree(d, ignore_errors=True); run('node', 'checks/stills.mjs', d, ','.join(map(str, frames)), scale, comp); fs = sorted(glob.glob(f'{d}/*.jpeg'))
    for i in range(0, len(fs), cols*3): py('checks/sheet.py', f'out/{name}_{i//(cols*3)+1}.jpg', cols, *fs[i:i+cols*3])
cmd, *arg = sys.argv[1:] or ['help']
if cmd == 'setup':
    if not os.path.exists(PY): run(sys.executable, '-m', 'venv', '.venv')
    py('-m', 'pip', 'install', '-q', '--disable-pip-version-check', '-r', 'requirements.txt'); run('npm', 'install', '--no-audit', '--no-fund'); run('npx', 'remotion', 'browser', 'ensure')
elif cmd in ('script', 'cut', 'voice', 'guide', 'eleven', 'plan'): py('audio/'+dict(script='voice_script', cut='cut_takes', voice='check_voice', guide='guide_voice', eleven='elevenlabs', plan='plan')[cmd]+'.py', *arg)
elif cmd == 'sound': [py(f'audio/{x}.py') for x in ('plan', 'music', 'mix')]
elif cmd == 'capture': run('node', 'capture/capture.mjs', *arg)
elif cmd == 'cast': timeline(); shutil.rmtree('out/cast', ignore_errors=True); run('node', 'checks/stills.mjs', 'out/cast', '0', '1', 'Cast'); print(os.path.abspath('out/cast/Cast.jpeg'))
elif cmd == 'look':
    T = timeline(); F = {round(float(x)*30) for x in arg}
    if not arg:                                            # the moments that matter: each line, each mark, each demo action, and just before each scene ends
        for s in T['scenes']:
            a = s['from']; F |= {a+12, a+s['len']-3} | {a+l['from']+(l['to']-l['from'])//2 for l in s['lines'].values()} | {a+m+4 for m in s['marks'].values()} | {a+x['f']+14 for p in s.get('steps', []) for x in p['acts']} | {a+p['end']-6 for p in s.get('steps', [])}
        F = {f for i, f in enumerate(sorted(F)) if i == 0 or f-sorted(F)[i-1] > 3}
    shots(sorted(f for f in F if 0 <= f < T['total']), 'look', 6)
elif cmd == 'strip': a, b = (round(float(x)*30) for x in arg[:2]); step = max(1, -(-(b-a+1)//24)); shots(range(a, b+1, step), 'strip', 8, '0.25')
elif cmd == 'render':
    timeline(); name = json.load(open('video.json', encoding='utf8')).get('file', 'video'); run('npx', 'tsc'); run('npx', 'remotion', 'render', 'Video', f'out/{name}.mp4', '--codec=h264', '--crf=17', '--pixel-format=yuv420p', '--color-space=bt709', '--audio-bitrate=256K', '--log=error', *arg); print(os.path.abspath(f'out/{name}.mp4'))
elif cmd == 'check': name = json.load(open('video.json', encoding='utf8')).get('file', 'video'); py('checks/check_video.py', f'out/{name}.mp4', *arg)
else: print(__doc__)
