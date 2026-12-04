"""Make the pale "not yet coloured" version of each map tile.

Every pixel stays in the same place: the tile is only drained of colour and
lightened to a grey-beige, so the app can fade from the pale tile to the
coloured one without anything moving. Areas that are already cream (the path
band and the faded top/bottom edges) are left untouched.

Usage:
    python scripts/make_pale_tiles.py                 # every tile in assets/game/map
    python scripts/make_pale_tiles.py in.png out.png  # one file
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image

MAP_DIR = Path(__file__).resolve().parent.parent / "assets" / "game" / "map"

# Antarctica is already near-white, so a pale version would look the same.
SKIP = {"antarctica"}
# Other artwork kept in the same folder that is not a map tile.
NOT_TILES = ("stage-", "path-", "landmark-")

# Lightest tone of the pale tile; close to the app's cream background (#FAF6EF).
PALE_TINT = np.array([250.0, 243.0, 233.0])
# Darkest and lightest brightness the pale tile uses (0-1). A narrow, high
# range gives the low-contrast "unpainted clay" look.
PALE_DARKEST = 0.74
PALE_LIGHTEST = 0.99


def make_pale(source: Path, target: Path) -> None:
    image = Image.open(source).convert("RGB")
    rgb = np.asarray(image, dtype=np.float64)

    luminance = (0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]) / 255.0
    brightness = PALE_DARKEST + (PALE_LIGHTEST - PALE_DARKEST) * luminance
    pale = brightness[..., None] * PALE_TINT

    # How far a pixel is from the tile's own cream background (sampled from the
    # top-left corner, which is always plain cream): 0 for the path band and
    # faded edges, 1 for scenery. The ramp is short so that light tints such as
    # blossom highlights and sea foam are drained too.
    background = rgb[:8, :8].reshape(-1, 3).mean(axis=0)
    distance = np.sqrt(((rgb - background) ** 2).sum(axis=-1))
    scenery = np.clip((distance - 6.0) / 12.0, 0.0, 1.0)[..., None]

    result = rgb * (1.0 - scenery) + pale * scenery
    target.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(np.clip(result, 0, 255).astype(np.uint8)).save(target, optimize=True)
    print(f"{source.name} -> {target.name} ({image.width}x{image.height})")


def main() -> None:
    if len(sys.argv) == 3:
        make_pale(Path(sys.argv[1]), Path(sys.argv[2]))
        return

    tiles = [
        tile
        for tile in sorted(MAP_DIR.glob("*.png"))
        if not tile.stem.endswith("-pale")
        and not tile.stem.startswith(NOT_TILES)
        and tile.stem not in SKIP
    ]
    if not tiles:
        print(f"No coloured tiles found in {MAP_DIR}")
        return
    for tile in tiles:
        make_pale(tile, tile.with_name(f"{tile.stem}-pale.png"))


if __name__ == "__main__":
    main()
