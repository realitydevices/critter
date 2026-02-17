#!/usr/bin/env python3
"""
Generate a 64x64 ingredient or recipe icon for Critter Kitchen.

Pipeline:
  1. Generate at 1024x1024 via Gemini (nano-banana) using template as reference
  2. Remove white/light background via corner flood-fill
  3. Resize to 64x64 with Lanczos

Usage:
    python img/make_icon.py <id> <description> [ingredients|recipes]

Example:
    python img/make_icon.py tomato "a bright red tomato" ingredients
"""

import sys
import os
import subprocess
import tempfile
from pathlib import Path


SKILL_PYTHON = Path.home() / '.claude/skills/nano-banana/.venv/bin/python'
SKILL_SCRIPT = Path.home() / '.claude/skills/nano-banana/generate.py'
TEMPLATE    = Path(__file__).parent / 'template_64x64.png'
ICON_SIZE   = 64
BG_TOLERANCE = 35  # color distance to treat as background


def remove_background(img, tolerance=BG_TOLERANCE):
    """Flood-fill from all 4 corners to remove white/light background, return RGBA image."""
    from PIL import Image
    import numpy as np

    img = img.convert('RGBA')
    data = np.array(img)
    h, w = data.shape[:2]
    visited = np.zeros((h, w), dtype=bool)
    mask = np.zeros((h, w), dtype=bool)

    def dist(a, b):
        return max(abs(int(a[0]) - int(b[0])),
                   abs(int(a[1]) - int(b[1])),
                   abs(int(a[2]) - int(b[2])))

    queue = []
    for y, x in [(0, 0), (0, w - 1), (h - 1, 0), (h - 1, w - 1)]:
        if not visited[y, x]:
            visited[y, x] = True
            mask[y, x] = True
            queue.append((y, x, tuple(data[y, x, :3])))

    while queue:
        y, x, seed = queue.pop(0)
        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
                pix = tuple(data[ny, nx, :3])
                if dist(pix, seed) < tolerance or dist(pix, (255, 255, 255)) < tolerance:
                    visited[ny, nx] = True
                    mask[ny, nx] = True
                    queue.append((ny, nx, pix))

    data[mask, 3] = 0
    return Image.fromarray(data)


def make_icon(item_id, description, category='ingredients'):
    from PIL import Image

    output = Path(__file__).parent / category / f'{item_id}.png'

    prompt = (
        f"Edit this blank canvas to contain a single cute {description} icon. "
        f"Pixel art style, bold simple shapes, transparent background, "
        f"cozy kids kitchen game aesthetic, centered on the canvas, no shadow, "
        f"flat pixel art illustration. Do not add text or labels."
    )

    with tempfile.NamedTemporaryFile(suffix='.png', delete=False) as tmp:
        tmp_path = tmp.name

    try:
        print(f"Generating {item_id}...")
        result = subprocess.run(
            [str(SKILL_PYTHON), str(SKILL_SCRIPT), prompt, tmp_path, str(TEMPLATE)],
            capture_output=True, text=True
        )
        if result.returncode != 0:
            print(f"  Error from generator: {result.stderr.strip()}")
            return False

        print(f"  Removing background...")
        img = Image.open(tmp_path)
        img = remove_background(img)

        print(f"  Resizing to {ICON_SIZE}x{ICON_SIZE}...")
        img = img.resize((ICON_SIZE, ICON_SIZE), Image.LANCZOS)

        output.parent.mkdir(parents=True, exist_ok=True)
        img.save(str(output))
        print(f"  Saved → {output}  (mode={img.mode}, size={img.size})")
        return True

    finally:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass


if __name__ == '__main__':
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)

    item_id     = sys.argv[1]
    description = sys.argv[2]
    category    = sys.argv[3] if len(sys.argv) > 3 else 'ingredients'

    ok = make_icon(item_id, description, category)
    sys.exit(0 if ok else 1)
