"""Make the Musk Memory title, splash and themed-icon files from the supplied art.

Reads three pictures from store/source-art/ and writes the files the app uses:

    home-title-musk-memory.webp -> assets/game/home/hero.png
        The Home screen title on flat cream. On tall phones the picture is
        narrower than the screen, so its left and right edges fade out;
        otherwise the clouds that touch those edges would end in a straight cut.
        Also writes assets/game/home/hero-top.png, a thin strip of the
        picture's top edge. The app stretches it up behind the phone's status
        bar, so the cloud at the top carries on to the top of the screen.

    splash-explorer.webp -> assets/splash-icon.png
        The mascot on white. The white is removed and the soft shadow kept, so
        it sits on the cream splash screen and on the dark one.

    icon-monochrome.png -> assets/android-icon-monochrome.png
        White art on black. The black becomes transparent; Android tints the
        rest for themed icons.

Usage:
    python scripts/make_brand_art.py
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCE_DIR = ROOT / "store" / "source-art"
ASSETS = ROOT / "assets"

HERO_SIZE = (1200, 1026)  # must match HERO_RATIO in src/screens/HomeScreen.tsx
HERO_FADE = 0.06          # share of the width that fades out at each side
HERO_TOP_ROWS = 8         # height of the strip that continues the picture's top edge
ICON_SIZE = 1024


def make_hero() -> None:
    art = Image.open(SOURCE_DIR / "home-title-musk-memory.webp").convert("RGB").resize(HERO_SIZE, Image.LANCZOS)
    width, height = art.size
    fade = int(width * HERO_FADE)
    ramp = np.linspace(0.0, 1.0, fade)
    ramp = ramp * ramp * (3 - 2 * ramp)  # eases in and out, so the fade has no visible start
    row = np.ones(width)
    row[:fade] = ramp
    row[-fade:] = ramp[::-1]
    alpha = Image.fromarray((np.tile(row, (height, 1)) * 255).astype(np.uint8), "L")
    art.putalpha(alpha)
    save(art, ASSETS / "game" / "home" / "hero.png")
    # Every row of the strip is the picture's top row, so stretching it taller changes nothing.
    top_row = art.crop((0, 0, width, 1))
    save(top_row.resize((width, HERO_TOP_ROWS), Image.NEAREST), ASSETS / "game" / "home" / "hero-top.png")


def make_splash() -> None:
    art = Image.open(SOURCE_DIR / "splash-explorer.webp").convert("RGB")
    rgb = np.asarray(art).astype(np.float64)
    red, green, blue = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    # How far a pixel is from white: 0 for the background, high for strong colour.
    depth = 254.0 - rgb.min(axis=2)

    # The background is the white, plus the pale lilac shadow, joined to the
    # picture's edge. The mascot's pink, yellow and green are never bluish, and
    # its purple limbs are far darker than the shadow, so neither is taken.
    # The shadow's darker middle is only looked for under the feet, so the
    # lighter side of the raised purple hand is not mistaken for it.
    rows = np.arange(art.height)[:, None]
    shadow_limit = np.where(rows > art.height * 0.8, 160, 60)
    could_be_background = (depth < 12) | ((blue > red + 5) & (blue > green + 5) & (depth < shadow_limit))
    # .copy() gives the picture its own memory; without it the fill below changes nothing.
    seed = Image.fromarray((could_be_background * 128).astype(np.uint8), "L").copy()
    for corner in [(0, 0), (art.width - 1, 0), (0, art.height - 1), (art.width - 1, art.height - 1)]:
        ImageDraw.floodfill(seed, corner, 255)
    background = np.asarray(seed) == 255

    # Background pixels become see-through by how white they are, which keeps
    # the shadow soft. A two-pixel rim of the mascot gets the same treatment,
    # more steeply, so no white fringe is left around it.
    rim = np.asarray(Image.fromarray((background * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) == 255
    alpha = np.ones_like(depth)
    alpha[background] = np.clip(depth[background] / 254.0, 0, 1)
    only_rim = rim & ~background
    alpha[only_rim] = np.clip(depth[only_rim] / 60.0, 0, 1)

    # Take the white back out of the colour of every part-transparent pixel.
    safe = np.maximum(alpha, 1e-3)[..., None]
    colour = np.clip((rgb - 255.0 * (1 - safe)) / safe, 0, 255)
    out = np.dstack([colour, alpha * 255]).astype(np.uint8)
    save(Image.fromarray(out, "RGBA").resize((ICON_SIZE, ICON_SIZE), Image.LANCZOS), ASSETS / "splash-icon.png")


def make_monochrome() -> None:
    art = Image.open(SOURCE_DIR / "icon-monochrome.png").convert("L").resize((ICON_SIZE, ICON_SIZE), Image.LANCZOS)
    out = Image.new("RGBA", art.size, (255, 255, 255, 0))
    out.putalpha(art)
    save(out, ASSETS / "android-icon-monochrome.png")


def save(image: Image.Image, target: Path) -> None:
    image.save(target, optimize=True)
    print(f"{target.relative_to(ROOT)}  {image.width}x{image.height}  {target.stat().st_size // 1024} KB")


def main() -> None:
    make_hero()
    make_splash()
    make_monochrome()


if __name__ == "__main__":
    main()
