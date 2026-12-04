"""Cut any one-row sprite sheet on a magenta background into separate PNG files.

The objects are found from the empty magenta columns between them, left to
right, and saved in that order under the names given. All files share one
canvas size so the objects keep their relative scale, each centred.

Usage:
    python scripts/cut_sprite_sheet.py sheet.png outdir name1 name2 name3 ...

Example:
    python scripts/cut_sprite_sheet.py stars.png assets/game/ui star-filled star-empty star-big
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image

from cut_stage_buttons import PADDING, remove_magenta, split_columns

# Objects closer together than this many pixels are treated as one object.
MERGE_GAP = 20


def split_shapes(solid: np.ndarray, count: int) -> list[np.ndarray]:
    """Split a True/False picture into its `count` biggest connected shapes.

    Returns one mask per shape, ordered left to right. Small loose pieces are
    added to the nearest big shape.
    """
    height, width = solid.shape
    labels = np.zeros((height, width), dtype=np.int32)
    parent = [0]

    def find(label: int) -> int:
        while parent[label] != label:
            parent[label] = parent[parent[label]]
            label = parent[label]
        return label

    # Label each horizontal run of solid pixels, joining runs that touch the row above.
    for y in range(height):
        row = np.concatenate([[False], solid[y], [False]])
        edges = np.flatnonzero(row[1:] != row[:-1])
        for start, end in zip(edges[::2], edges[1::2]):
            above = np.unique(labels[y - 1, start:end]) if y else np.array([0])
            roots = {find(int(label)) for label in above if label}
            if roots:
                label = min(roots)
                for root in roots:
                    parent[root] = label
            else:
                label = len(parent)
                parent.append(label)
            labels[y, start:end] = label
    labels = np.array([find(label) for label in range(len(parent))], dtype=np.int32)[labels]

    sizes = np.bincount(labels.ravel())
    sizes[0] = 0
    order = np.argsort(sizes)[::-1]
    big = [int(label) for label in order[:count] if sizes[label] > 0]
    if len(big) != count:
        raise SystemExit(f"Expected {count} objects but found {len(big)}; objects may be touching.")

    def centre(label: int) -> np.ndarray:
        ys, xs = np.nonzero(labels == label)
        return np.array([ys.mean(), xs.mean()])

    big.sort(key=lambda label: centre(label)[1])
    masks = [labels == label for label in big]
    centres = [centre(label) for label in big]
    for label in order[count:]:
        if sizes[label] < 30:
            break
        nearest = int(np.argmin([np.linalg.norm(centre(int(label)) - c) for c in centres]))
        masks[nearest] |= labels == label
    return masks


def main() -> None:
    if len(sys.argv) < 4:
        raise SystemExit(__doc__)
    sheet, out_dir, names = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:]
    # Optional "--merge-gap=N" for sheets whose objects sit closer together.
    merge_gap = MERGE_GAP
    # Optional "--clean-pockets" to clear leftover magenta inside objects.
    clean_pockets = "--clean-pockets" in names
    if clean_pockets:
        names.remove("--clean-pockets")
    for name in list(names):
        if name.startswith("--merge-gap="):
            merge_gap = int(name.split("=", 1)[1])
            names.remove(name)

    rgb = np.asarray(Image.open(sheet).convert("RGB"), dtype=np.float64)
    rgba = remove_magenta(rgb)
    if clean_pockets:
        # Small shaded pockets of background (between legs, behind a leaf) are
        # darker than the open background and can survive. Anything still
        # clearly magenta is removed. Do not use on sheets with purple objects.
        weakest = np.minimum(rgb[..., 0], rgb[..., 2])
        rgba[(weakest - rgb[..., 1] > 60) & (weakest > 1.5 * rgb[..., 1]), 3] = 0.0
    alpha = rgba[..., 3]

    # Loose parts of one object (such as sparkle lines beside a gift box) sit
    # only a few pixels away from it; join them so they are not cut off.
    spans = []
    for left, right in split_columns(alpha):
        if spans and left - spans[-1][1] < merge_gap:
            spans[-1] = (spans[-1][0], right)
        else:
            spans.append((left, right))

    crops = []
    if len(spans) == len(names):
        for left, right in spans:
            rows = np.where((alpha[:, left:right] > 40).any(axis=1))[0]
            crops.append(rgba[rows[0] : rows[-1] + 1, left:right])
    else:
        # Objects overlap side to side (one leans over the next), so empty
        # columns cannot separate them. Split by connected shape instead.
        for mask in split_shapes(alpha > 40, len(names)):
            rows, cols = np.where(mask.any(axis=1))[0], np.where(mask.any(axis=0))[0]
            box = (slice(rows[0], rows[-1] + 1), slice(cols[0], cols[-1] + 1))
            crop = rgba[box].copy()
            crop[..., 3] *= mask[box]
            crops.append(crop)

    side = max(max(crop.shape[0], crop.shape[1]) for crop in crops) + 2 * PADDING
    out_dir.mkdir(parents=True, exist_ok=True)
    for name, crop in zip(names, crops):
        height, width = crop.shape[:2]
        canvas = np.zeros((side, side, 4))
        top = (side - height) // 2
        left = (side - width) // 2
        canvas[top : top + height, left : left + width] = crop
        Image.fromarray(canvas.astype(np.uint8), "RGBA").save(out_dir / f"{name}.png", optimize=True)
        print(f"{name}.png  object {width}x{height} on {side}x{side}")


if __name__ == "__main__":
    main()
