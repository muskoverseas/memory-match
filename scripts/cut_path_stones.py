"""Cut two single stepping stones (one purple, one light) out of the path sheet.

The sheet shows a straight run and two curves on a magenta background. The app
places single stones along the map path itself, so fixed curve pieces are not
needed: only the first two stones of the straight run are saved.

Usage:
    python scripts/cut_path_stones.py                  # assets/game/map/path-stones.png
    python scripts/cut_path_stones.py sheet.png outdir
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image

from cut_stage_buttons import MAP_DIR, PADDING, remove_magenta, split_columns

NAMES = ["path-stone-purple", "path-stone-light"]


def main() -> None:
    sheet = Path(sys.argv[1]) if len(sys.argv) > 1 else MAP_DIR / "path-stones.png"
    out_dir = Path(sys.argv[2]) if len(sys.argv) > 2 else MAP_DIR

    rgba = remove_magenta(np.asarray(Image.open(sheet).convert("RGB"), dtype=np.float64))
    alpha = rgba[..., 3]

    spans = split_columns(alpha)
    if len(spans) < len(NAMES):
        raise SystemExit(f"Found only {len(spans)} separate shapes; the stones may be touching.")

    crops = []
    for left, right in spans[: len(NAMES)]:
        rows = np.where((alpha[:, left:right] > 40).any(axis=1))[0]
        crops.append(rgba[rows[0] : rows[-1] + 1, left:right])

    side = max(max(crop.shape[0], crop.shape[1]) for crop in crops) + 2 * PADDING
    out_dir.mkdir(parents=True, exist_ok=True)
    for name, crop in zip(NAMES, crops):
        height, width = crop.shape[:2]
        canvas = np.zeros((side, side, 4))
        top = (side - height) // 2
        left = (side - width) // 2
        canvas[top : top + height, left : left + width] = crop
        Image.fromarray(canvas.astype(np.uint8), "RGBA").save(out_dir / f"{name}.png", optimize=True)
        print(f"{name}.png  stone {width}x{height} on {side}x{side}")


if __name__ == "__main__":
    main()
