from pathlib import Path

from PIL import Image

src = Path(
    r"C:\Users\moham\.cursor\projects\d-MernStack-fullStack-hesab\assets\screen-73c5ae91-d34e-47cd-9e56-b440b2dc3ca0.jpg"
)
out_dir = Path(r"D:\MernStack\fullStack\hesab\frontend\public")
out_dir.mkdir(parents=True, exist_ok=True)

img = Image.open(src).convert("RGBA")
print("source size:", img.size)

img.resize((512, 512), Image.Resampling.LANCZOS).save(
    out_dir / "hesab-logo.png", optimize=True
)

for size, name in [
    (16, "favicon-16x16.png"),
    (32, "favicon-32x32.png"),
    (48, "favicon-48x48.png"),
    (180, "apple-touch-icon.png"),
    (192, "icon-192.png"),
    (512, "icon-512.png"),
]:
    img.resize((size, size), Image.Resampling.LANCZOS).save(
        out_dir / name, optimize=True
    )

img.save(
    out_dir / "favicon.ico",
    format="ICO",
    sizes=[(16, 16), (32, 32), (48, 48)],
)

print("written:")
for path in sorted(out_dir.glob("*")):
    if path.suffix.lower() in {".ico", ".png"} and any(
        key in path.name for key in ("favicon", "icon", "hesab", "apple")
    ):
        print(f"  {path.name}: {path.stat().st_size} bytes")
