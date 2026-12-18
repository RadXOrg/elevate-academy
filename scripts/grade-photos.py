"""One shared monochrome grade for every KAIRO DOJO photo.

Shadows map to the brand ink (#0B0B0D), highlights to the brand paper
(#F5F3EF), with a gentle S-curve, optional softening for images that read
slightly illustrated, and a fixed-seed luminance-weighted film grain.
Output: progressive JPEGs in public/images.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(sys.argv[1])          # project root
SRC = Path(sys.argv[2])           # folder with originals
OUT = ROOT / "public" / "images"

INK = np.array([11, 11, 13], dtype=np.float32)
PAPER = np.array([245, 243, 239], dtype=np.float32)

# name: (source file, crop box or None, soften radius, contrast, exposure, max width)
JOBS = {
    "hero":      ("hero-v2.png",   None,                 0.0, 1.10, 0.97, 2000),
    "little":    ("little3.png",   None,                 0.9, 1.08, 1.00, 2000),
    "junior":    ("junior.png",    None,                 0.7, 1.10, 0.98, 2000),
    "adult":     ("sparring.png",  None,                 1.4, 1.22, 0.82, 2000),
    "sensei-1":  ("sensei1.png",   (16, 16, 912, 1136),  0.0, 1.05, 1.00, 1200),
    "philosophy": ("belt-tie.png",  None,                 0.4, 1.08, 0.97, 1200),
    "dojo":      ("dojo-empty.png", None,                0.0, 1.06, 1.00, 2000),
    "fist":      ("fist.png",      None,                 1.5, 1.20, 0.85, 1200),
    "group-bow": ("group-bow.png", None,                 1.6, 1.14, 0.86, 2000),
    "mentor":    ("mentor.png",    None,                 0.8, 1.06, 0.98, 1200),
}


def s_curve(x: np.ndarray, k: float) -> np.ndarray:
    """Contrast around mid-grey, smooth at both ends (x in 0..1)."""
    y = 0.5 + (x - 0.5) * k
    # soft shoulder / toe so nothing clips harshly
    return np.clip(3 * y**2 - 2 * y**3, 0, 1) * 0.35 + np.clip(y, 0, 1) * 0.65


def grade(name, src, crop, soften, contrast, exposure, max_w):
    im = Image.open(SRC / src).convert("RGB")
    if crop:
        im = im.crop(crop)
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    if soften:
        im = im.filter(ImageFilter.GaussianBlur(soften))

    rgb = np.asarray(im).astype(np.float32) / 255.0
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    lum = np.clip(lum * exposure, 0, 1)
    lum = s_curve(lum, contrast)

    # film grain: strongest in the mid-tones, fixed seed for reproducible output
    rng = np.random.default_rng(7)
    noise = rng.normal(0, 1, lum.shape).astype(np.float32)
    noise = Image.fromarray(((noise * 40) + 128).clip(0, 255).astype(np.uint8)).filter(
        ImageFilter.GaussianBlur(0.45)
    )
    noise = (np.asarray(noise).astype(np.float32) - 128) / 40
    weight = 0.028 * (1 - np.abs(lum - 0.5) * 1.4).clip(0.25, 1)
    lum = np.clip(lum + noise * weight, 0, 1)

    out = INK + (PAPER - INK) * lum[..., None]
    img = Image.fromarray(out.clip(0, 255).astype(np.uint8))
    dest = OUT / f"{name}.jpg"
    img.save(dest, "JPEG", quality=84, optimize=True, progressive=True, subsampling=0)
    print(f"{name}.jpg {img.size} {dest.stat().st_size // 1024} KB")


for name, job in JOBS.items():
    grade(name, *job)
