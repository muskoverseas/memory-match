"""Shrink the fun fact pictures to the size the app shows them at.

Each fact-*.png in assets/game/facts is scaled down to 256x256. Pictures that
are already that size or smaller are left alone, so it is safe to run again.

Usage:
    python scripts/shrink_facts.py
"""

from pathlib import Path

from PIL import Image

FACTS_DIR = Path(__file__).resolve().parent.parent / "assets" / "game" / "facts"
SIZE = 256


def main() -> None:
    before = after = 0
    for path in sorted(FACTS_DIR.glob("fact-*.png")):
        before += path.stat().st_size
        image = Image.open(path).convert("RGBA")
        if image.width > SIZE:
            image.resize((SIZE, SIZE), Image.LANCZOS).save(path, optimize=True)
        after += path.stat().st_size
    print(f"{before // 1024} KB -> {after // 1024} KB")


if __name__ == "__main__":
    main()
