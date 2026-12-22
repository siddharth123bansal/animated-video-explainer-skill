# Puts frames side by side with their time: sheet.py <out.jpg> <columns> <frame.jpeg ...>
import os, sys
from PIL import Image, ImageDraw, ImageFont
out, cols, *fs = sys.argv[1:]; cols = min(int(cols), len(fs)); ims = [Image.open(f).convert('RGB') for f in fs]; w, h = ims[0].size; s = Image.new('RGB', (cols*(w+8), -(-len(ims)//cols)*(h+8)), (255, 0, 120)); font = ImageFont.load_default(26)
for i, (im, f) in enumerate(zip(ims, fs)):
    x, y = i % cols*(w+8), i//cols*(h+8); s.paste(im, (x, y)); n = os.path.splitext(os.path.basename(f))[0]; n = f'{int(n)/30:.2f} s' if n.isdigit() else n; d = ImageDraw.Draw(s); d.rectangle([x, y, x+22+13*len(n), y+34], fill=(0, 0, 0)); d.text((x+8, y+2), n, fill=(255, 255, 255), font=font)
s.save(out, quality=88); print(os.path.abspath(out))
