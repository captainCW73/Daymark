from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
MASTER_PATH = ROOT / "docs/brand/daymark-icon-master.png"
PALETTE = {
    "navy": (7, 19, 29),
    "cyan": (86, 199, 244),
    "amber": (245, 166, 35),
    "white": (242, 240, 233),
}

master = Image.open(MASTER_PATH).convert("RGBA")
pixels = master.load()
for y in range(master.height):
    for x in range(master.width):
        r, g, b, a = pixels[x, y]
        maximum, minimum = max(r, g, b), min(r, g, b)
        color = PALETTE["navy"]
        if maximum > 145 and maximum - minimum < 72:
            color = PALETTE["white"]
        elif r > 120 and r > g * 1.12 and g > b * 1.45:
            color = PALETTE["amber"]
        elif maximum > 95 and b > r * 1.12 and g > r * 1.08:
            color = PALETTE["cyan"]
        pixels[x, y] = (*color, a)

master.save(MASTER_PATH, optimize=True)

for size in (16, 32, 48, 96, 128):
    icon = master.resize((size, size), Image.Resampling.LANCZOS)
    icon.save(ROOT / f"public/icons/icon{size}.png", optimize=True)
    if size == 128:
        icon.save(ROOT / "docs/store/icon128.png", optimize=True)

promo_path = ROOT / "docs/store/promo-small-440x280.png"
promo = Image.open(promo_path).convert("RGBA")
ImageDraw.Draw(promo).rectangle((0, 0, 228, 280), fill=(*PALETTE["navy"], 255))
promo.alpha_composite(master.resize((176, 176), Image.Resampling.LANCZOS), (38, 52))
promo.save(promo_path, optimize=True)
