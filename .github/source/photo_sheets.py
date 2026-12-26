# Packs photos/ into 16-photo sheets, build/ph/<n>.jpg, for the claude.ai pages. Rerun after adding photos, and upload the sheets with the page.
import pathlib
from PIL import Image
root = pathlib.Path(__file__).parent; fs = sorted((root.parent.parent / "photos").glob("*.jpg"), key=lambda f: f.stem)
out = root / "build/ph"; out.mkdir(parents=True, exist_ok=True)
for n in range(0, len(fs), 16):
    sheet = Image.new("RGB", (2400, 1600), "white")
    for i, f in enumerate(fs[n:n + 16]):
        sheet.paste(Image.open(f).convert("RGB").resize((600, 400)), (i % 4 * 600, i // 4 * 400))
    sheet.save(out / f"{n // 16}.jpg", quality=84, optimize=True, progressive=True)
print(len(fs), "photos,", len(list(out.glob("*.jpg"))), "sheets")
