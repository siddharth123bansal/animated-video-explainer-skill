# Writes what each speaker has to record: audio/script/<speaker>.txt (paste it into the voice tool) and, once, the list of takes to cut
import os
from common import V, lines, read, spoken, stop, write
L = lines(); os.makedirs('audio/script', exist_ok=True); takes = read('audio/takes.json', []); known = {i for t in takes for i in t['lines']}
if os.path.exists('audio/takes.json') and (gone := known-{l['id'] for l in L}): stop(f"audio/takes.json names lines that are no longer in video.json: {', '.join(sorted(gone))}")
print(f"{len(L)} lines, {sum(len(l['text'].split()) for l in L)} words\n")
for who, c in V['cast'].items():
    mine = [l for l in L if l['who'] == who]
    if not mine: print(f'{who}: on screen only, says nothing\n'); continue
    text = '\n\n'.join((f"[{l['mood']}] " if l.get('mood') else '')+spoken(l['text']) for l in mine)
    with open(f'audio/script/{who}.txt', 'w', encoding='utf8') as f: f.write(text+'\n')
    v = c['voice']; print(f"== {who}: {c['who']}\n   voice: {v.get('describe') or '(describe this voice in video.json)'}\n   {len(text)} characters -> audio/script/{who}.txt\n\n{text}\n")
    new = [l['id'] for l in mine if l['id'] not in known]
    if new: takes.append(dict(file=f'{who}.mp3', lines=new))
write('audio/takes.json', takes, indent=1)
print('Save each recording in audio/takes/ under the file name in audio/takes.json, then run: python make.py cut')
