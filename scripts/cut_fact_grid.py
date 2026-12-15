"""Cut a grid of fun fact pictures on a magenta background into separate files.

Each object is found by its own outline; the grid (read left to right, top
to bottom) only says which code it gets. Every object is centred on a square transparent canvas and
saved at 256x256 as fact-<code>.png.

Usage (run from the scripts folder):
    python cut_fact_grid.py sheet.webp COLUMNS ROWS ../assets/game/facts code1 code2 ...

Example:
    python cut_fact_grid.py africa.webp 4 3 ../assets/game/facts za ke eg ng ma tz gh et mg sn ug bw
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image

from cut_sprite_sheet import split_shapes
from cut_stage_buttons import remove_magenta

SIZE = 256
# Empty space left around the object, as a share of the canvas.
MARGIN = 0.04


def main() -> None:
    if len(sys.argv) < 6:
        raise SystemExit(__doc__)
    sheet, columns, rows = Path(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3])
    out_dir, codes = Path(sys.argv[4]), sys.argv[5:]
    if len(codes) != columns * rows:
        raise SystemExit(f"Expected {columns * rows} codes, got {len(codes)}.")

    rgb = np.asarray(Image.open(sheet).convert("RGB"), dtype=np.float64)
    rgba = remove_magenta(rgb)
    # Soft shadows under the objects are a darker magenta and survive the
    # first pass. Red and blue are nearly equal in them, unlike in pink
    # flowers or rose water, so only those pixels are cleared.
    weakest = np.minimum(rgb[..., 0], rgb[..., 2])
    shadow = (weakest - rgb[..., 1] > 22) & (np.abs(rgb[..., 0] - rgb[..., 2]) < 35)
    rgba[shadow, 3] = 0.0
    height, width = rgba.shape[:2]

    # Objects often reach past their grid cell, so each one is cut by its own
    # outline; the grid is only used to tell which object belongs to which code.
    masks = split_shapes(rgba[..., 3] > 40, len(codes))
    by_cell = {}
    for mask in masks:
        ys, xs = np.nonzero(mask)
        cell = (min(rows - 1, int(ys.mean() * rows / height)), min(columns - 1, int(xs.mean() * columns / width)))
        if cell in by_cell:
            raise SystemExit(f"Two objects landed in row {cell[0] + 1}, column {cell[1] + 1}; objects may be touching.")
        by_cell[cell] = mask

    out_dir.mkdir(parents=True, exist_ok=True)
    for index, code in enumerate(codes):
        mask = by_cell[divmod(index, columns)]
        ys, xs = np.where(mask.any(axis=1))[0], np.where(mask.any(axis=0))[0]
        box = (slice(ys[0], ys[-1] + 1), slice(xs[0], xs[-1] + 1))
        crop = rgba[box].copy()
        crop[..., 3] *= mask[box]

        picture = Image.fromarray(crop.astype(np.uint8), "RGBA")
        room = round(SIZE * (1 - 2 * MARGIN))
        scale = room / max(picture.size)
        picture = picture.resize((max(1, round(picture.width * scale)), max(1, round(picture.height * scale))), Image.LANCZOS)
        canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
        canvas.paste(picture, ((SIZE - picture.width) // 2, (SIZE - picture.height) // 2))
        canvas.save(out_dir / f"fact-{code}.png", optimize=True)
        print(f"fact-{code}.png  object {crop.shape[1]}x{crop.shape[0]}")


if __name__ == "__main__":
    main()
