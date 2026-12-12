"""Generate recipe photos locally with SDXL-Turbo on an NVIDIA GPU.

Reads .github/photo-queue.json and writes photos/<key>.jpg (600x400) for every key that has no photo yet,
most-used dish types first. Existing photos are never overwritten, so it can be stopped and re-run.

Setup (Windows or Linux, RTX 50-series needs the CUDA 12.8 build of PyTorch):
  python -m venv .venv  &&  .venv\\Scripts\\activate        (Linux/macOS: source .venv/bin/activate)
  pip install torch --index-url https://download.pytorch.org/whl/cu128
  pip install diffusers transformers accelerate safetensors pillow
Run from the repo root:
  python .github/scripts/make_photos.py            (all missing photos)
  python .github/scripts/make_photos.py 10         (only the next 10)
The first run downloads the model (about 7 GB) from Hugging Face.
"""
import json, pathlib, re, sys, zlib

import torch
from diffusers import AutoPipelineForText2Image
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
QUEUE = ROOT / ".github" / "photo-queue.json"
OUT = ROOT / "photos"
STYLE = ", overhead food photography, top-down, soft natural window light, {surface}, sharp focus, appetizing, photorealistic"


def short_prompt(full):
    """SDXL reads about 75 tokens: keep the dish description, add a compact photo style."""
    dish, _, rest = full.partition(" Realistic professional overhead food photograph")
    surface = rest.split("window light, ", 1)[-1].split(".", 1)[0] if rest else "wooden table"
    return dish.rstrip(".") + STYLE.format(surface=surface)


def main():
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else None
    queue = json.loads(QUEUE.read_text(encoding="utf-8"))
    OUT.mkdir(exist_ok=True)
    todo = [q for q in queue if not (OUT / f"{q['key']}.jpg").exists()][:limit]
    if not todo:
        update_app()
        print("Every dish type already has a photo.")
        return
    pipe = AutoPipelineForText2Image.from_pretrained(
        "stabilityai/sdxl-turbo", torch_dtype=torch.float16, variant="fp16").to("cuda")
    for i, q in enumerate(todo, 1):
        g = torch.Generator("cuda").manual_seed(zlib.crc32(q["key"].encode()))
        img = pipe(short_prompt(q["prompt"]), num_inference_steps=4, guidance_scale=0.0,
                   width=768, height=512, generator=g).images[0]
        img.resize((600, 400), Image.LANCZOS).save(OUT / f"{q['key']}.jpg", quality=82, optimize=True, progressive=True)
        q["done"] = True
        QUEUE.write_text(json.dumps(queue, indent=1), encoding="utf-8")
        print(f"[{i}/{len(todo)}] {q['key']}")
    update_app()
    print("Done. Commit and push photos/, .github/photo-queue.json, index.html and sean&alexa/index.html.")


def update_app():
    """Point both households' pages at every photo in photos/."""
    keys = json.dumps(sorted(f.stem for f in OUT.glob("*.jpg")))
    for page in (ROOT / "index.html", ROOT / "sean&alexa" / "index.html"):
        html = page.read_text(encoding="utf-8")
        page.write_text(re.sub(r"const PHOTOS=new Set\(\[[^\]]*\]\)", "const PHOTOS=new Set(" + keys + ")", html, count=1), encoding="utf-8")


if __name__ == "__main__":
    main()
