# Builds the two claude.ai pages: build/main.html and build/sa.html. Each artifact also holds a copy of 3d/ and of ph/ (made by photo_sheets.py).
import re, json, pathlib
root = pathlib.Path(__file__).parent; site = root.parent.parent
s = (root / "build/index.html").read_text()
inj = '''<script>window.FAMILY=1;window.HH={"id": "sean-alexa", "name": "Sean & Alexa", "title": "Family meal library", "ls": "glp1f-", "kids": [{"id": "am", "name": "Amelia", "own": true}]}</script>'''
atlas = "<script>window.PHOTO_ATLAS=" + json.dumps({k: i for i, k in enumerate(sorted(f.stem for f in (site / "photos").glob("*.jpg")))}, separators=(",", ":")) + "</script>"
m = re.search(r'<meta name="viewport"[^>]*>', s)
main = s[:m.end()] + atlas + s[m.end():]
sa = (s[:m.end()] + inj + atlas + s[m.end():]).replace("<title>GLP-1 meal library</title>", "<title>Sean &amp; Alexa's meals</title>", 1)
(root / "build/main.html").write_text(main); (root / "build/sa.html").write_text(sa)
print("artifact pages built", len(main), len(sa))
