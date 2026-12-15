"""Cuts the game-screen scenery pictures out of their magenta backgrounds.

  scene:       the green hill with the landmarks standing on it. Kept at its
               full width (it runs edge to edge) and given extra rows of hill
               along the bottom, so it can reach under a phone's bottom inset.
  mascot-peek: the mascot with its globe and map, trimmed to its outline.

Usage:
    python scripts/cut_game_art.py scene.webp mascot.webp assets/game/scenery
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from cut_stage_buttons import remove_magenta

SCENE_WIDTH = 1400
# Extra rows added under the scene by repeating its last row.
SCENE_EXTRA_ROWS = 120
MASCOT_WIDTH = 1200


def cut(source: str) -> Image.Image:
    rgb = np.asarray(Image.open(source).convert("RGB"), dtype=np.float64)
    return Image.fromarray(remove_magenta(rgb).astype(np.uint8), "RGBA")


def scaled(image: Image.Image, width: int) -> Image.Image:
    return image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)


def main() -> None:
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
    extended = Image.new("RGBA", (SCENE_WIDTH, scene.height + SCENE_EXTRA_ROWS))
    extended.paste(scene, (0, 0))
    last_row = scene.crop((0, scene.height - 1, SCENE_WIDTH, scene.height))
    extended.paste(last_row.resize((SCENE_WIDTH, SCENE_EXTRA_ROWS)), (0, scene.height))
    extended.save(out / "scene.png", optimize=True)
    print("scene", extended.size, "picture rows:", scene.height)

    mascot = cut(mascot_source)
    mascot = mascot.crop(mascot.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox())
    mascot = scaled(mascot, MASCOT_WIDTH)
    mascot.save(out / "mascot-peek.png", optimize=True)
    print("mascot-peek", mascot.size)


if __name__ == "__main__":
    main()
