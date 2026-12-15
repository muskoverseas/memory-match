"""Cuts the Home screen artwork.

Two sources:
  mock-up: the full-screen design, one flat picture on plain cream. The app
           draws the same cream behind everything, so the title picture and the
           bottom leaves are kept as opaque crops, with the parts that belong
           to real buttons painted over with cream.
  globe:   the globe with landmarks and side clouds on magenta. Cut out and trimmed at the
           top. Its flat bottom edge is hidden in the app behind the World
           Trip button.

Note: the mock-up carries the old title, "Memory Match". The title picture now
in use (hero.png) is made by scripts/make_brand_art.py; run that again after
this script, which overwrites hero.png.

Usage: python scripts/cut_home_art.py mockup.webp globe.webp assets/game/home
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

from cut_stage_buttons import remove_magenta

CREAM = (253, 241, 226)  # must match HOME_BACKGROUND in src/screens/HomeScreen.tsx


GLOBE_WIDTH = 1400


def cut_globe(source):
    rgb = np.asarray(Image.open(source).convert('RGB'), dtype=np.float64)
    pixels = remove_magenta(rgb).astype(np.uint8)
    # The white palace has tiny see-through windows that still show magenta.
    # Clear them there only: the pagoda's purple roof would match the same test.
    height, width = pixels.shape[:2]
    box = pixels[: int(height * 0.6), int(width * 0.39) : int(width * 0.62)]
    red, green, blue = (box[..., i].astype(int) for i in range(3))
    box[(np.minimum(red, blue) - green > 60) & (np.minimum(red, blue) > 1.5 * green)] = 0
    # Strong magenta left in small gaps between palm fronds (the pagoda's
    # purple roof is much weaker on this test, so it is safe everywhere).
    red, green, blue = (pixels[..., i].astype(int) for i in range(3))
    pixels[np.minimum(red, blue) - green > 110] = 0
    globe = Image.fromarray(pixels, 'RGBA')
    top = globe.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()[1]
    globe = globe.crop((0, top, globe.width, globe.height))
    globe = globe.resize((GLOBE_WIDTH, round(globe.height * GLOBE_WIDTH / globe.width)), Image.LANCZOS)
    return globe


def main():
    source, globe_source, out_dir = sys.argv[1:4]
    os.makedirs(out_dir, exist_ok=True)
    mock = Image.open(source).convert('RGB')
    assert mock.size == (877, 1794), mock.size

    # Mascot, title plaque, "World Trip" ribbon and the two tagline lines.
    mock.crop((0, 0, 877, 750)).save(os.path.join(out_dir, 'hero.png'), optimize=True)

    globe = cut_globe(globe_source)
    globe.save(os.path.join(out_dir, 'globe.png'), optimize=True)
    print('globe', globe.size)

    # Leaves and clouds along the bottom edge, minus the two small buttons.
    leaves = mock.crop((0, 1600, 877, 1794))
    ImageDraw.Draw(leaves).rectangle((80, 0, 800, 96), fill=CREAM)
    leaves.save(os.path.join(out_dir, 'leaves.png'), optimize=True)


if __name__ == '__main__':
    main()
