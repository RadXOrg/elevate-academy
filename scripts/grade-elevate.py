"""
ELEVATE ACADEMY photo grade.

Monochrome grade that keeps reds (gloves, hand wraps) in colour, so every image
shares one look with the #E63946 accent. Upscales to the target width when the
source is smaller (interim previews), with a light unsharp mask and a fixed-seed grain.

Usage:  python scripts/grade-elevate.py <out_dir> <src> <name> [width] [contrast] [exposure] [red_keep]
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

INK = np.array([11, 11, 13], dtype=np.float32) / 255
PAPER = np.array([245, 243, 239], dtype=np.float32) / 255


def scurve(x, contrast):
    x = np.clip(x, 0, 1)
    return np.clip(0.5 + (x - 0.5) * contrast + 0.0 * x, 0, 1)


def grade(src, out, width=1920, contrast=1.12, exposure=1.0, red_keep=0.85):
    im = Image.open(src).convert("RGB")
    src_w = im.width
    # small Canva previews carry a 1-2px light border: trim it (full exports have none)
    if src_w < 1000:
        im = im.crop((2, 2, im.width - 2, im.height - 2))
    if im.width != width:
        ratio = 9 / 16 if abs(im.width / im.height - 16 / 9) < 0.05 else im.height / im.width
        h = round(width * ratio)
        im = im.resize((width, h), Image.LANCZOS)
        if width > 1.5 * src_w:
            im = im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=70, threshold=2))
    a = np.asarray(im).astype(np.float32) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    lum = scurve(lum * exposure, contrast)
    mono = INK + (PAPER - INK) * lum[..., None]

    # red mask: hue near red with real saturation
    mx = a.max(-1)
    mn = a.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    redness = np.clip((r - np.maximum(g, b)) / np.maximum(r, 1e-6), 0, 1)
    mask = (
        np.clip((redness - 0.34) / 0.18, 0, 1)
        * np.clip((sat - 0.38) / 0.22, 0, 1)
        * np.clip((mx - 0.12) / 0.12, 0, 1)
    )
    # soften and de-speckle: open (min then max) removes isolated red pixels
    m = Image.fromarray((mask * 255).astype(np.uint8))
    m = m.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5))
    mask = np.asarray(m).astype(np.float32) / 255 * red_keep
    # pull kept reds toward the brand red while keeping their shading
    brand = np.array([230, 57, 70], dtype=np.float32) / 255
    tinted = brand * (0.35 + 0.9 * lum[..., None])
    out_rgb = mono * (1 - mask[..., None]) + np.clip(tinted, 0, 1) * mask[..., None]

    rng = np.random.default_rng(7)
    noise = rng.normal(0, 1, lum.shape).astype(np.float32)
    weight = 0.035 * (1 - np.abs(lum - 0.45) * 1.2).clip(0.25, 1)
    out_rgb = np.clip(out_rgb + (noise * weight)[..., None], 0, 1)

    Image.fromarray((out_rgb * 255).astype(np.uint8)).save(out, "JPEG", quality=86, optimize=True, progressive=True)
    print(out, Image.open(out).size)


if __name__ == "__main__":
    out_dir, src, name = sys.argv[1:4]
    extra = [float(x) for x in sys.argv[4:]]
    width = int(extra[0]) if len(extra) > 0 else 1920
    contrast = extra[1] if len(extra) > 1 else 1.12
    exposure = extra[2] if len(extra) > 2 else 1.0
    red_keep = extra[3] if len(extra) > 3 else 0.85
    grade(src, f"{out_dir}/{name}.jpg", width, contrast, exposure, red_keep)
