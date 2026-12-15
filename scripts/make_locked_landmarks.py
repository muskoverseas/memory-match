"""Make the greyed-out "locked" version of each region landmark.

The shape and transparency stay identical; only the colour is drained to a
pale grey, so the app can swap or fade between the locked and unlocked
landmark without anything moving. The padlock is drawn by the app on top.

Usage:
    python scripts/make_locked_landmarks.py   # every landmark-*.png in assets/game/map
"""

from pathlib import Path

import numpy as np
from PIL import Image

MAP_DIR = Path(__file__).resolve().parent.parent / "assets" / "game" / "map"

# Brightness range of the locked landmark (0-1): light, low contrast.
LOCKED_DARKEST = 0.52
LOCKED_LIGHTEST = 0.92
LOCKED_TINT = np.array([236.0, 234.0, 240.0])


def make_locked(source: Path, target: Path) -> None:
    rgba = np.asarray(Image.open(source).convert("RGBA"), dtype=np.float64)
    rgb, alpha = rgba[..., :3], rgba[..., 3:]
    luminance = (0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]) / 255.0
    brightness = LOCKED_DARKEST + (LOCKED_LIGHTEST - LOCKED_DARKEST) * luminance
    grey = brightness[..., None] * LOCKED_TINT
    result = np.dstack([np.clip(grey, 0, 255), alpha[..., 0]])
    Image.fromarray(result.astype(np.uint8), "RGBA").save(target, optimize=True)
    print(f"{source.name} -> {target.name}")


def main() -> None:
    landmarks = [p for p in sorted(MAP_DIR.glob("landmark-*.png")) if not p.stem.endswith("-locked")]
    if not landmarks:
        print(f"No landmarks found in {MAP_DIR}")
        return
    for landmark in landmarks:
        make_locked(landmark, landmark.with_name(f"{landmark.stem}-locked.png"))


if __name__ == "__main__":
    main()
