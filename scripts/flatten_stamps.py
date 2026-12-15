"""Clean the passport stamp outlines down to one flat ink colour each.

After cutting, the stamps keep a thin pink-white line between their rings and
pale specks from the "worn ink" look. Each stamp is a single ink colour, so
every pixel is repainted in that colour and anything that was not ink (the
pale line, the specks) becomes see-through, like real stamp ink on paper.

Usage:
    python scripts/flatten_stamps.py   # every stamp-*.png in assets/game/passport
"""

from pathlib import Path

import numpy as np
from PIL import Image

PASSPORT_DIR = Path(__file__).resolve().parent.parent / "assets" / "game" / "passport"

# Colour distance from the ink colour where a pixel starts and finishes fading out.
INK_NEAR = 45.0
INK_FAR = 120.0


def flatten(path: Path) -> None:
    rgba = np.asarray(Image.open(path).convert("RGBA"), dtype=np.float64)
    rgb, alpha = rgba[..., :3], rgba[..., 3]

    highest, lowest = rgb.max(axis=-1), rgb.min(axis=-1)
    saturation = (highest - lowest) / np.maximum(highest, 1.0)
    is_ink = (alpha > 200) & (saturation > 0.45)
    ink = np.median(rgb[is_ink], axis=0)

    distance = np.sqrt(((rgb - ink) ** 2).sum(axis=-1))
    keep = 1.0 - np.clip((distance - INK_NEAR) / (INK_FAR - INK_NEAR), 0.0, 1.0)

    result = np.empty_like(rgba)
    result[..., :3] = ink
    result[..., 3] = alpha * keep
    Image.fromarray(result.astype(np.uint8), "RGBA").save(path, optimize=True)
    print(f"{path.name}  ink colour #{int(ink[0]):02X}{int(ink[1]):02X}{int(ink[2]):02X}")


def main() -> None:
    for path in sorted(PASSPORT_DIR.glob("stamp-*.png")):
        flatten(path)


if __name__ == "__main__":
    main()
