"""Cuts the game-screen scenery pictures out of their magenta backgrounds.

  scene:       the green hill with the landmarks standing on it. Kept at its
               full width (it runs edge to edge) and given extra rows of hill
               along the bottom, so it can reach under a phone's bottom inset.
  mascot-peek: the mascot with its globe and map, trimmed to its outline.

Usage:
    python scripts/cut_game_art.py scene.webp mascot.webp assets/game/scenery

To rebuild only the hill under the scene, from the scene.png already in the folder:
    python scripts/cut_game_art.py --rebuild-hill assets/game/scenery
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from cut_stage_buttons import remove_magenta

SCENE_WIDTH = 1400
# Rows of the supplied picture once it is scaled to SCENE_WIDTH.
SCENE_PICTURE_ROWS = 442
# Extra rows of plain hill added under the picture. Phones with three
# navigation buttons have a tall strip at the bottom, and the hill must reach
# the bottom edge behind it. Keep SCENE_FILE_HEIGHT in
# src/components/GameScenery.tsx in step with this.
SCENE_EXTRA_ROWS = 400
# Over this many rows, ending this far below the picture, the picture melts
# into one flat green. The supplied art stops part-way down the side leaves;
# without this they ended in a straight cut with stripes underneath.
HILL_BLEND_ROWS = 110
HILL_BLEND_BELOW = 50
MASCOT_WIDTH = 1200


def cut(source: str) -> Image.Image:
    rgb = np.asarray(Image.open(source).convert("RGB"), dtype=np.float64)
    return Image.fromarray(remove_magenta(rgb).astype(np.uint8), "RGBA")


def scaled(image: Image.Image, width: int) -> Image.Image:
    return image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)


def with_hill(scene: Image.Image) -> Image.Image:
    """Adds the plain hill under the scene picture and blends the two together."""
    picture = np.asarray(scene.convert("RGBA")).astype(np.float64)
    rows, width = picture.shape[:2]
    out = np.zeros((rows + SCENE_EXTRA_ROWS, width, 4))
    out[:rows] = picture
    out[rows:] = picture[-1]
    # The flat green is the hill's own colour at the middle of the last row.
    middle = picture[-1, width // 3 : 2 * width // 3, :3]
    green = np.median(middle, axis=0)
    start = rows + HILL_BLEND_BELOW - HILL_BLEND_ROWS
    ramp = np.clip((np.arange(out.shape[0]) - start) / HILL_BLEND_ROWS, 0, 1)
    ramp = (ramp * ramp * (3 - 2 * ramp))[:, None, None]
    out[..., :3] = out[..., :3] * (1 - ramp) + green * ramp
    out[start:, :, 3] = np.maximum(out[start:, :, 3], 255 * ramp[start:, :, 0])
    print("hill green: #%02X%02X%02X" % tuple(int(round(v)) for v in green))
    return Image.fromarray(out.round().astype(np.uint8), "RGBA")


def main() -> None:
    if sys.argv[1] == "--rebuild-hill":
        target = Path(sys.argv[2]) / "scene.png"
        picture = Image.open(target).convert("RGBA").crop((0, 0, SCENE_WIDTH, SCENE_PICTURE_ROWS))
        extended = with_hill(picture)
        extended.save(target, optimize=True)
        print("scene", extended.size)
        return

    scene_source, mascot_source, out_dir = sys.argv[1:]
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)

    scene = cut(scene_source)
    # The white palace in the middle has tiny see-through windows that still
    # show magenta. Clear them there only: the pagoda's purple roof would
    # match the same test.
    pixels = np.asarray(scene).copy()
    box = pixels[: int(scene.height * 0.63), int(scene.width * 0.39) : int(scene.width * 0.62)]
    red, green, blue = (box[..., i].astype(int) for i in range(3))
    pink = (np.minimum(red, blue) - green > 60) & (np.minimum(red, blue) > 1.5 * green)
    box[pink] = 0
    scene = Image.fromarray(pixels, "RGBA")
    top = scene.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()[1]
    scene = scaled(scene.crop((0, top, scene.width, scene.height)), SCENE_WIDTH)
    assert scene.height == SCENE_PICTURE_ROWS, scene.height
    extended = with_hill(scene)
    extended.save(out / "scene.png", optimize=True)
    print("scene", extended.size, "picture rows:", scene.height)

    mascot = cut(mascot_source)
    mascot = mascot.crop(mascot.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox())
    mascot = scaled(mascot, MASCOT_WIDTH)
    mascot.save(out / "mascot-peek.png", optimize=True)
    print("mascot-peek", mascot.size)


if __name__ == "__main__":
    main()
