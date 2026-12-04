"""Make the Android home-screen (launcher) icon files from the store icon art.

Android crops launcher icons to a circle or rounded square and only promises
to show the middle of the image, so the art is placed smaller on a larger
canvas of the same flat purple. The art's own purple background blends into
the canvas, so no cut-out is needed.

Reads store/icon-world-trip-source.png and writes into assets/icon-world-trip/:
    icon.png                     full-size square icon (art fills the square)
    android-icon-foreground.png  art at 54% size, centred on purple
    android-icon-background.png  plain purple

Usage:
    python scripts/make_launcher_icon.py
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "store" / "icon-world-trip-source.png"
OUT_DIR = ROOT / "assets" / "icon-world-trip"

SIZE = 1024
# Share of the canvas the art takes up. Android always shows the middle 61%
# and usually a little more, so 54% keeps the whole mascot and globe visible.
ART_SHARE = 0.54
FEATHER = 14  # pixels over which the art's edge fades into the canvas


def main() -> None:
    art = Image.open(SOURCE).convert("RGB")
    pixels = np.asarray(art)
    # The four corners are plain background; their median is the canvas colour.
    corners = np.concatenate([pixels[:12, :12], pixels[:12, -12:], pixels[-12:, :12], pixels[-12:, -12:]])
    purple = tuple(int(v) for v in np.median(corners.reshape(-1, 3), axis=0))

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    art.resize((SIZE, SIZE), Image.LANCZOS).save(OUT_DIR / "icon.png", optimize=True)
    Image.new("RGB", (SIZE, SIZE), purple).save(OUT_DIR / "android-icon-background.png", optimize=True)

    side = round(SIZE * ART_SHARE)
    small = art.resize((side, side), Image.LANCZOS)
    mask = Image.new("L", (side, side), 0)
    ImageDraw.Draw(mask).rectangle((FEATHER, FEATHER, side - FEATHER - 1, side - FEATHER - 1), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(FEATHER / 2))
    foreground = Image.new("RGB", (SIZE, SIZE), purple)
    offset = (SIZE - side) // 2
    foreground.paste(small, (offset, offset), mask)
    foreground.save(OUT_DIR / "android-icon-foreground.png", optimize=True)

    print(f"canvas purple #{purple[0]:02X}{purple[1]:02X}{purple[2]:02X}, art {side}px on {SIZE}px")


if __name__ == "__main__":
    main()
