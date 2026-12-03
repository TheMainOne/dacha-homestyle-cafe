"""Create the transparent brand logo from the original artwork."""
from pathlib import Path
from PIL import Image

assets = Path(__file__).resolve().parents[1] / "dist" / "assets"
with Image.open(assets / "dacha-logo.webp") as source:
    source = source.convert("RGB")
    assert source.size == (899, 902), "Unexpected logo dimensions"
    # Keep the same 4:3 crop as the original website.
    source = source.crop((98, 190, 802, 718))
    # Convert dark ink into opacity, suppress the cream background.
    alpha = Image.new("L", source.size)
    alpha.putdata([
        max(0, min(255, round((0.92 * 255 - (0.2126*r + 0.7152*g + 0.0722*b)) / 0.52)))
        for r, g, b in source.getdata()
    ])
    logo = Image.new("RGBA", source.size, (96, 92, 73, 0))
    logo.putalpha(alpha)
    assert alpha.getextrema() == (0, 255), "Logo must contain transparent and opaque pixels"
    assert all(alpha.getpixel(p) == 0 for p in [(0,0),(703,0),(0,527),(703,527)]), "Logo corners must be transparent"
    logo.save(assets / "dacha-logo-transparent.png", optimize=True)

# Use the native transparent PNG on Pages, with the self-contained SVG retained
# for local previews and other static hosting without a build step.
for page in (assets.parent).glob("*.html"):
    html = page.read_text(encoding="utf-8")
    page.write_text(html.replace("./assets/dacha-logo-transparent.svg", "./assets/dacha-logo-transparent.png"), encoding="utf-8")
