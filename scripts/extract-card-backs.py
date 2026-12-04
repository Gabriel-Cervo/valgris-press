#!/usr/bin/env python3
"""
Extract and clean all 8 elemental card-back illustrations from the concept art
sheet by @Hikaru_Artt_ & @mandev0401 into crisp, transparent, print-ready PNGs.

Usage:
  python3 scripts/extract-card-backs.py /path/to/concept-sheet.jpg
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "assets" / "card-backs"

BG_RGB = np.array([127.0, 121.0, 121.0], dtype=np.float32)
BG_LUM = float(0.299 * BG_RGB[0] + 0.587 * BG_RGB[1] + 0.114 * BG_RGB[2])

# Elemental copperplate/woodcut ink palettes: (mid_wash_rgb, deep_ink_rgb)
ELEMENT_INKS: dict[str, tuple[tuple[int, int, int], tuple[int, int, int]]] = {
    "sangue": ((162, 26, 38), (76, 10, 18)),
    "morte": ((62, 59, 53), (17, 16, 15)),
    "conhecimento": ((150, 102, 22), (50, 32, 6)),
    "energia": ((90, 48, 168), (28, 13, 68)),
}

# Exact regions (x0, y0, x1, y1) and optional corner exclusion boxes [(ex0, ey0, ex1, ey1)]
# in original 1024x986 image coordinates so zero neighbor pixels leak in.
ARTWORKS: list[dict] = [
    {
        "name": "conhecimento-1",
        "elemento": "conhecimento",
        "box": (66, 40, 236, 374),
        "exclude": [],
    },
    {
        "name": "energia-1",
        "elemento": "energia",
        "box": (236, 75, 473, 430),
        "exclude": [
            (467, 75, 473, 148),  # morte-1 top-left curl
            (236, 408, 285, 430),  # conhecimento-2 top-right corner
        ],
        "preserve_chromatic": True,
    },
    {
        "name": "morte-1",
        "elemento": "morte",
        "box": (466, 15, 685, 372),
        "exclude": [
            (466, 148, 473, 372),  # energia-1 right flame tip
        ],
    },
    {
        "name": "sangue-1",
        "elemento": "sangue",
        "box": (682, 88, 958, 440),
        "exclude": [],
    },
    {
        "name": "conhecimento-2",
        "elemento": "conhecimento",
        "box": (56, 408, 282, 725),
        "exclude": [],
    },
    {
        "name": "energia-2",
        "elemento": "energia",
        "box": (294, 470, 510, 776),
        "exclude": [],
    },
    {
        "name": "morte-2",
        "elemento": "morte",
        "box": (522, 426, 734, 758),
        "exclude": [],
    },
    {
        "name": "sangue-2",
        "elemento": "sangue",
        "box": (755, 482, 966, 796),
        "exclude": [],
    },
]


def extract_one(src: Image.Image, spec: dict, scale: int = 2) -> Image.Image:
    x0, y0, x1, y1 = spec["box"]
    crop = np.array(src.crop((x0, y0, x1, y1)).convert("RGB"), dtype=np.float32)

    # Mask out any tiny corner overlap with exact background before upscaling
    for ex0, ey0, ex1, ey1 in spec.get("exclude", []):
        lx0 = max(0, ex0 - x0)
        ly0 = max(0, ey0 - y0)
        lx1 = min(crop.shape[1], ex1 - x0)
        ly1 = min(crop.shape[0], ey1 - y0)
        if lx1 > lx0 and ly1 > ly0:
            crop[ly0:ly1, lx0:lx1] = BG_RGB

    # 2x Lanczos upscale + very subtle unsharp mask for crisp print linework
    up_img = Image.fromarray(crop.astype(np.uint8), mode="RGB").resize(
        (crop.shape[1] * scale, crop.shape[0] * scale),
        Image.Resampling.LANCZOS,
    )
    up_img = up_img.filter(ImageFilter.UnsharpMask(radius=1.1, percent=95, threshold=2))
    rgb = np.array(up_img, dtype=np.float32)

    lum = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]

    # Darkness below uniform #7f7979 canvas
    dark = np.clip((BG_LUM - lum) / (BG_LUM - 16.0), 0.0, 1.0)
    # Chromatic distance from #7f7979 (catches vibrant blue/red flames even at mid-lum)
    cdist = np.linalg.norm(rgb - BG_RGB, axis=2) / 118.0

    # Combine with a clean noise floor that eliminates 100% of JPEG ringing
    raw_strength = np.maximum(dark, cdist * 0.88)
    noise_floor = 0.075
    full_ink = 0.80
    alpha_lin = np.clip((raw_strength - noise_floor) / (full_ink - noise_floor), 0.0, 1.0)

    # Slight contrast curve so fine pencil lines stay crisp and washes stay soft
    alpha = np.power(alpha_lin, 0.82)

    # Elemental ink color ramp (lighter mid-wash -> deep dark ink linework)
    mid_rgb, deep_rgb = ELEMENT_INKS[spec["elemento"]]
    mid_arr = np.array(mid_rgb, dtype=np.float32)
    deep_arr = np.array(deep_rgb, dtype=np.float32)

    # Higher darkness pushes color toward deep_ink; soft shading stays in rich mid_wash
    ink_t = np.clip((alpha - 0.12) / 0.72, 0.0, 1.0)[:, :, None]
    out_rgb = mid_arr * (1.0 - ink_t) + deep_arr * ink_t

    # Preserve & enrich the vivid cobalt-blue and crimson-red chromatic energy in energia-1
    if spec.get("preserve_chromatic"):
        r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
        red_mask = np.clip((r - b - 18.0) / 58.0, 0.0, 1.0)
        blue_mask = np.clip((b - r - 44.0) / 78.0, 0.0, 1.0)
        # Keep chromatic strokes vivid & punchy
        vivid_red = np.array([214.0, 22.0, 56.0], dtype=np.float32)
        vivid_blue = np.array([12.0, 78.0, 232.0], dtype=np.float32)

        out_rgb = out_rgb * (1.0 - red_mask[:, :, None]) + vivid_red * red_mask[:, :, None]
        out_rgb = out_rgb * (1.0 - blue_mask[:, :, None]) + vivid_blue * blue_mask[:, :, None]
        alpha = np.clip(np.maximum(alpha, np.maximum(red_mask, blue_mask) * 0.96), 0.0, 1.0)

    # Zero RGB on fully transparent pixels for clean PNG compression
    alpha_u8 = np.round(alpha * 255.0).astype(np.uint8)

    # Remove tiny stray isolated dust specks (< 55 px at 2x scale) near outer margins
    # without touching fine dots inside the artwork silhouette
    h, w = alpha_u8.shape
    fg = alpha_u8 > 14
    visited = np.zeros_like(fg, dtype=bool)
    from collections import deque

    for sy in range(h):
        for sx in range(w):
            if fg[sy, sx] and not visited[sy, sx]:
                q = deque([(sy, sx)])
                visited[sy, sx] = True
                pts = []
                while q:
                    cy, cx = q.popleft()
                    pts.append((cy, cx))
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            ny, nx = cy + dy, cx + dx
                            if 0 <= ny < h and 0 <= nx < w and fg[ny, nx] and not visited[ny, nx]:
                                visited[ny, nx] = True
                                q.append((ny, nx))
                if len(pts) < 48:
                    # Only clear micro-specks near outer border bands (stray pencil dust)
                    ys_p = [p[0] for p in pts]
                    xs_p = [p[1] for p in pts]
                    near_edge = (
                        min(ys_p) < 28
                        or max(ys_p) > h - 28
                        or min(xs_p) < 28
                        or max(xs_p) > w - 28
                    )
                    if near_edge:
                        for py, px in pts:
                            alpha_u8[py, px] = 0

    out_u8 = np.round(np.clip(out_rgb, 0.0, 255.0)).astype(np.uint8)
    out_u8[alpha_u8 == 0] = 0

    rgba = np.dstack([out_u8, alpha_u8])

    # Tight-crop to visible ink with clean breathing padding
    ys, xs = np.where(alpha_u8 > 14)
    pad = 12
    cy0 = max(0, int(ys.min()) - pad)
    cy1 = min(rgba.shape[0], int(ys.max()) + 1 + pad)
    cx0 = max(0, int(xs.min()) - pad)
    cx1 = min(rgba.shape[1], int(xs.max()) + 1 + pad)
    tight = rgba[cy0:cy1, cx0:cx1]

    return Image.fromarray(tight, mode="RGBA")


def main() -> None:
    if len(sys.argv) < 2:
        print(
            "Usage: python3 scripts/extract-card-backs.py <path-to-concept-sheet.jpg>",
            file=sys.stderr,
        )
        sys.exit(1)

    source_path = Path(sys.argv[1])
    if not source_path.exists():
        print(f"Source image not found: {source_path}", file=sys.stderr)
        sys.exit(1)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    src = Image.open(source_path)

    for spec in ARTWORKS:
        out_img = extract_one(src, spec, scale=2)
        out_path = OUT_DIR / f"{spec['name']}.png"
        out_img.save(out_path, format="PNG", optimize=True)
        kb = os.path.getsize(out_path) / 1024.0
        print(f"Saved {out_path.name:20s} {out_img.size[0]:3d}x{out_img.size[1]:3d}  ({kb:5.1f} KB)")


if __name__ == "__main__":
    main()
