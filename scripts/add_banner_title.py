"""Add the game title to the Play Store feature graphic.

Reads store/feature-graphic-world-trip.png (the art with no text) and writes
store/feature-graphic-world-trip-titled.png. The text is drawn at three times
the size and scaled down so the edges stay smooth.

Usage:
    python scripts/add_banner_title.py
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

STORE_DIR = Path(__file__).resolve().parent.parent / "store"
FONT = "C:/Windows/Fonts/ARLRDBD.TTF"  # Arial Rounded MT Bold

SCALE = 3
LEFT, TOP = 44, 92           # top-left corner of the title, in banner pixels
MAX_WIDTH = 372              # widest the title may be, in banner pixels
NAVY = (28, 31, 58)
WHITE = (255, 255, 255)
YELLOW = (255, 201, 77)


def fit_font(text: str, start_size: int) -> ImageFont.FreeTypeFont:
    size = start_size
    while ImageFont.truetype(FONT, size).getlength(text) > MAX_WIDTH * SCALE:
        size -= 2
    return ImageFont.truetype(FONT, size)


def main() -> None:
    art = Image.open(STORE_DIR / "feature-graphic-world-trip.png").convert("RGBA")
    layer = Image.new("RGBA", (art.width * SCALE, art.height * SCALE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)

    y = TOP * SCALE
    for text, colour, start_size in [("Memory Match", WHITE, 66), ("World Trip", YELLOW, 80)]:
        font = fit_font(text, start_size * SCALE)
        x = LEFT * SCALE
        stroke = 5 * SCALE
        # Soft drop shadow, then the outlined word on top.
        draw.text((x, y + 5 * SCALE), text, font=font, fill=NAVY, stroke_width=stroke, stroke_fill=NAVY)
        draw.text((x, y), text, font=font, fill=colour, stroke_width=stroke, stroke_fill=NAVY)
        y += int(font.size * 1.12)

    art.alpha_composite(layer.resize(art.size, Image.LANCZOS))
    target = STORE_DIR / "feature-graphic-world-trip-titled.png"
    art.convert("RGB").save(target, optimize=True)
    print(f"{target.name}  {art.width}x{art.height}")


if __name__ == "__main__":
    main()
