"""Cut the stage-button sprite sheet into six transparent PNG files.

The sheet is one row of buttons on a plain magenta (#FF00FF) background. The
magenta is removed, the magenta tint is cleaned off the soft edges, and each
button is saved on its own canvas. Every canvas is the same size and the
buttons keep their relative scale (the region finale stays the biggest), with
each button centred horizontally and resting on the same baseline.

Usage:
    python scripts/cut_stage_buttons.py                  # assets/game/map/stage-buttons.png
    python scripts/cut_stage_buttons.py sheet.png outdir
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

MAP_DIR = Path(__file__).resolve().parent.parent / "assets" / "game" / "map"

# Left-to-right order of the buttons on the sheet.
NAMES = ["stage-locked", "stage-current", "stage-cleared", "stage-bonus", "stage-finale", "stage-soon"]

MAGENTA = np.array([255.0, 0.0, 255.0])
# "Magenta-ness" (min(R, B) - G) where a pixel starts and finishes fading out.
# The purple button scores about 60-80, the background about 255.
KEY_KEEP = 95.0
KEY_REMOVE = 215.0
PADDING = 16


def remove_magenta(rgb: np.ndarray) -> np.ndarray:
    """Return an RGBA float array with the magenta background made transparent."""
    key = np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]
    alpha = 1.0 - np.clip((key - KEY_KEEP) / (KEY_REMOVE - KEY_KEEP), 0.0, 1.0)

    # Edge pixels are a mix of button colour and magenta; take the magenta back out.
    safe_alpha = np.maximum(alpha, 0.05)[..., None]
    colour = (rgb - (1.0 - alpha[..., None]) * MAGENTA) / safe_alpha
    colour = np.clip(colour, 0.0, 255.0)
    colour[alpha == 0.0] = 0.0

    # Purple and hot-pink surfaces sit close to magenta and can come out partly
    # see-through. Real edges are always right next to fully transparent pixels,
    # so any partly transparent pixel further than a few pixels from one is the
    # inside of an object: make it solid again with its original colour.
    empty = Image.fromarray(((alpha == 0.0) * 255).astype(np.uint8), "L")
    near_edge = np.asarray(empty.filter(ImageFilter.MaxFilter(9))) > 0
    inside = (alpha > 0.0) & (alpha < 1.0) & ~near_edge
    colour[inside] = rgb[inside]
    alpha[inside] = 1.0

    # Pull the outline in by one pixel so no thin magenta rim is left behind.
    alpha_image = Image.fromarray((alpha * 255.0).astype(np.uint8), "L").filter(ImageFilter.MinFilter(3))
    return np.dstack([colour, np.asarray(alpha_image, dtype=np.float64)])


def split_columns(alpha: np.ndarray) -> list[tuple[int, int]]:
    """Find the left/right edges of each button from the empty columns between them."""
    filled = (alpha > 40).sum(axis=0) > 2
    spans, start = [], None
    for x, is_filled in enumerate(filled):
        if is_filled and start is None:
            start = x
        elif not is_filled and start is not None:
            spans.append((start, x))
            start = None
    if start is not None:
        spans.append((start, len(filled)))
    return [span for span in spans if span[1] - span[0] > 20]


def main() -> None:
    sheet = Path(sys.argv[1]) if len(sys.argv) > 1 else MAP_DIR / "stage-buttons.png"
    out_dir = Path(sys.argv[2]) if len(sys.argv) > 2 else MAP_DIR

    rgb = np.asarray(Image.open(sheet).convert("RGB"), dtype=np.float64)
    rgba = remove_magenta(rgb)
    alpha = rgba[..., 3]

    spans = split_columns(alpha)
    if len(spans) != len(NAMES):
        raise SystemExit(f"Expected {len(NAMES)} buttons but found {len(spans)}; the buttons may be touching.")

    crops = []
    for left, right in spans:
        rows = np.where((alpha[:, left:right] > 40).any(axis=1))[0]
        crops.append(rgba[rows[0] : rows[-1] + 1, left:right])

    side = max(max(crop.shape[0], crop.shape[1]) for crop in crops) + 2 * PADDING
    out_dir.mkdir(parents=True, exist_ok=True)
    for name, crop in zip(NAMES, crops):
        height, width = crop.shape[:2]
        canvas = np.zeros((side, side, 4))
        top = side - PADDING - height
        left = (side - width) // 2
        canvas[top : top + height, left : left + width] = crop
        Image.fromarray(canvas.astype(np.uint8), "RGBA").save(out_dir / f"{name}.png", optimize=True)
        print(f"{name}.png  button {width}x{height} on {side}x{side}")


if __name__ == "__main__":
    main()
