"""Johto Poster art: cuts the artwork out of Sean Manges's posters (used with his permission) and sizes it.

Sean posts as GriinFX on DeviantArt / Reddit and SeanManges on Redbubble ("Gold Tower", "Silver Whirlpools").
Sources (scripts/johto-poster/source/):
  tin-tower-poster-deviantart.png  900x1200, transparent background: the gold side-bar poster ("THE TIN TOWER"),
        from deviantart.com/griinfx/art/Johto-Region-Gold-843112079 (the largest size served to visitors; the page
        lists a 2400x3200 original that only Sean can hand over). Art window x176-836, y36-1050. Smooth Ho-Oh.
  whirl-islands-card-reddit.png    2386x3968: the ice-blue card, posted by Sean (u/GriinFX) at
        reddit.com/r/pokemon/comments/mrqm3o (i.redd.it/s84lmk317ft61.png). Art window x114-2271 from y114; the
        wave edge ends at y3210 and his title text starts at y3288, so the cut stops at y3261.
  Older, smaller copies kept for reference: tin-tower-poster.jpg (750x1000 Redbubble), tin-tower-card.jpg (429x713,
        the gold CARD with the pixel Ho-Oh that matches Lugia; not online any bigger, ask Sean for it),
        whirl-islands-card.jpg (429x713), whirl-islands-card-large.webp (1203x2000).

Output: src/templates/poster/*.jpg, WIDTH px wide (the art panel is 852px; the rest is room for the Top Cut's zoom).
Smaller sources go up with Lanczos + a light unsharp mask. After changing a file, update w/h in
src/templates/poster/index.tsx (printed below).

Run: python3 scripts/johto-poster/build.py (needs Pillow)
"""
from pathlib import Path
from PIL import Image, ImageFilter

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src' / 'templates' / 'poster'
WIDTH = 1400
CUTS = {
    'poster-tin-tower.jpg': ('tin-tower-poster-deviantart.png', (176, 36, 837, 1051)),
    'poster-whirl-islands.jpg': ('whirl-islands-card-reddit.png', (114, 114, 2272, 3262)),
}
for out, (src, box) in CUTS.items():
    im = Image.open(HERE / 'source' / src).convert('RGBA')
    art = Image.alpha_composite(Image.new('RGBA', im.size, (0, 0, 0, 255)), im).convert('RGB').crop(box)
    h = round(art.height * WIDTH / art.width)
    sized = art.resize((WIDTH, h), Image.LANCZOS)
    if WIDTH > art.width:
        sized = sized.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
    sized.save(OUT / out, quality=90)
    print(out, art.size, '->', sized.size)
