"""
Turns the crew's approved stills into short, silent, looping clips.

Nobody's face or pose is touched. The view drifts in and out very slowly, the
lights that are already in the picture breathe, and a few sparks, petals or
wisps of steam go past. Everything repeats exactly, so the loop has no join.

Usage: python3 scripts/art/move-portraits.py [look/n ...]   (needs Pillow, numpy and ffmpeg)
"""
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

CREW = Path(__file__).resolve().parents[2] / "public/raven/crew"
W, H, FPS, SECONDS = 640, 360, 24, 6
N = FPS * SECONDS

AMBER, BLUE, TEAL, GOLD, PETAL, STEAM = (255, 165, 60), (90, 185, 255), (70, 235, 220), (255, 210, 120), (255, 150, 90), (225, 225, 230)

# lights: x, y, radius, colour, strength, how many breaths in a loop, where it starts
# drift: kind ("sparks" up, "petals" down, "steam" up from one place), how many, colour, area x0 y0 x1 y1
SCENES = {
    "roger/1": dict(face=(300, 110), lights=[(276, 96, 26, AMBER, 0.35, 2, 0), (326, 96, 26, AMBER, 0.35, 2, 0), (304, 280, 34, AMBER, 0.45, 3, 1), (520, 270, 90, AMBER, 0.16, 2, 2), (90, 300, 90, AMBER, 0.16, 3, 4)]),
    "roger/2": dict(face=(490, 100), lights=[(464, 88, 24, AMBER, 0.3, 2, 0), (505, 86, 24, AMBER, 0.3, 2, 0), (470, 210, 30, AMBER, 0.55, 3, 1), (330, 25, 80, GOLD, 0.2, 2, 3)]),
    "roger/3": dict(face=(210, 60), lights=[(600, 70, 120, GOLD, 0.25, 1, 0)], drift=("sparks", 14, GOLD, (330, 60, 640, 340))),
    "robert/1": dict(face=(300, 85), lights=[(386, 185, 75, BLUE, 0.4, 2, 0), (386, 185, 150, BLUE, 0.13, 3, 2), (410, 50, 40, AMBER, 0.3, 5, 1), (135, 210, 40, AMBER, 0.25, 4, 3)], drift=("sparks", 16, BLUE, (320, 60, 460, 200))),
    "edworthy/1": dict(face=(425, 65), lights=[(345, 90, 50, AMBER, 0.35, 5, 0), (560, 110, 50, AMBER, 0.3, 4, 2), (422, 248, 22, BLUE, 0.4, 2, 1)]),
    "edworthy/2": dict(face=(270, 70), lights=[(505, 40, 50, AMBER, 0.35, 4, 0), (40, 175, 50, AMBER, 0.3, 5, 2), (180, 60, 60, AMBER, 0.18, 3, 4)], drift=("steam", 9, STEAM, (190, 150, 320, 300))),
    "dan/1": dict(face=(435, 100), lights=[(165, 110, 90, (190, 220, 130), 0.3, 3, 0), (165, 110, 45, (210, 240, 160), 0.25, 7, 1)], drift=("sparks", 14, (215, 235, 140), (30, 60, 620, 330))),
    "dan/2": dict(face=(265, 130), lights=[(290, 60, 110, GOLD, 0.25, 2, 0), (560, 80, 60, GOLD, 0.25, 3, 2)], drift=("petals", 18, PETAL, (0, 0, 640, 340))),
    "death/1": dict(face=(280, 120), lights=[(500, 165, 130, GOLD, 0.2, 2, 0), (560, 300, 70, AMBER, 0.2, 3, 2), (70, 140, 60, AMBER, 0.2, 3, 4)]),
    "death/2": dict(face=(215, 90), lights=[(480, 110, 120, (255, 235, 215), 0.13, 3, 0), (330, 290, 110, TEAL, 0.12, 2, 2)], drift=("steam", 8, STEAM, (425, 60, 500, 125))),
    "botty/1": dict(face=(330, 170), lights=[(225, 40, 36, AMBER, 0.5, 3, 0), (282, 158, 40, TEAL, 0.35, 2, 1), (382, 140, 40, TEAL, 0.35, 2, 1)]),
    "storyella/1": dict(face=(255, 90), lights=[(70, 180, 110, GOLD, 0.35, 2, 0), (350, 120, 80, GOLD, 0.3, 2, 0.6), (500, 290, 70, AMBER, 0.2, 3, 2)], drift=("sparks", 26, GOLD, (20, 60, 440, 350))),
    "storyella/2": dict(face=(340, 130), lights=[(80, 110, 120, GOLD, 0.35, 2, 0), (540, 240, 50, BLUE, 0.4, 3, 2), (520, 60, 60, AMBER, 0.25, 4, 1)], drift=("sparks", 26, GOLD, (0, 20, 640, 350))),
}

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def spot(x, y, r):
    return np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (2 * (r / 1.6) ** 2))[..., None]


def screen(img, light):
    return img + light * (1 - img / 255)


def particles(kind, count, colour, area, t, rng_seed):
    rng = np.random.default_rng(rng_seed)
    x0, y0, x1, y1 = area
    layer = np.zeros((H, W, 3), np.float32)
    for _ in range(count):
        sx, sy, phase, size, sway = rng.random(5)
        k = (t + phase) % 1.0  # Each goes past once in a loop.
        shown = math.sin(math.pi * k) ** 1.5
        if kind == "steam":
            x = x0 + (0.3 + sx * 0.4) * (x1 - x0) + math.sin(2 * math.pi * (t + sway)) * 7
            y, r, power = y1 - k * (y1 - y0), 12 + 16 * k, 0.12
        elif kind == "petals":
            x = x0 + sx * (x1 - x0) + math.sin(2 * math.pi * (k + sway)) * 22
            y, r, power = y0 + (sy * 0.5 + k * 0.6) * (y1 - y0), 2.4 + size * 2.2, 0.85
        else:
            x = x0 + sx * (x1 - x0) + math.sin(2 * math.pi * (k + sway)) * 10
            y, r, power = y0 + (sy - k * 0.35) * (y1 - y0), 1.6 + size * 1.8, 0.9
        reach = int(r * 3) + 1
        ax, bx, ay, by = max(0, int(x) - reach), min(W, int(x) + reach), max(0, int(y) - reach), min(H, int(y) + reach)
        if ax >= bx or ay >= by:
            continue
        d = (xx[ay:by, ax:bx] - x) ** 2 + (yy[ay:by, ax:bx] - y) ** 2
        layer[ay:by, ax:bx] += (np.exp(-d / (2 * (r * 0.7) ** 2)) * shown * power)[..., None] * np.array(colour, np.float32)
    return layer


def draw(name):
    scene = SCENES[name]
    still = Image.open(CREW / f"{name}.webp").convert("RGB")
    fx, fy = scene["face"]
    base = still.resize((W * 2, H * 2), Image.LANCZOS)
    glows = [(spot(x, y, r) * np.array(c, np.float32) * s, n, p) for x, y, r, c, s, n, p in scene["lights"]]
    off_face = np.clip(1 - 1.6 * spot(fx, fy + 20, 110), 0, 1)  # Nothing drifts across anybody's face.
    out = CREW / f"{name}.mp4"
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "29", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out)],
        stdin=subprocess.PIPE,
    )
    for f in range(N):
        t = f / N
        zoom = 1 + 0.03 * (1 - math.cos(2 * math.pi * t)) / 2
        w, h = W / zoom, H / zoom
        left, top = (W - w) * fx / W, (H - h) * fy / H
        img = np.asarray(base.resize((W, H), Image.BICUBIC, box=(left * 2, top * 2, (left + w) * 2, (top + h) * 2)), np.float32)
        for glow, n, p in glows:
            img = screen(img, glow * (math.sin(2 * math.pi * n * t + p) * 0.5 + 0.5))
        if "drift" in scene:
            kind, count, colour, area = scene["drift"]
            img = screen(img, particles(kind, count, colour, area, t, 7) * off_face)
        ff.stdin.write(np.clip(img, 0, 255).astype(np.uint8).tobytes())
    ff.stdin.close()
    if ff.wait():
        raise SystemExit(f"ffmpeg failed on {name}")
    print(name, round(out.stat().st_size / 1024), "KB")


for each in sys.argv[1:] or SCENES:
    draw(each)
