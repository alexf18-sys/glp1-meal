"""Adds a recipe submitted through a GitHub issue to recipes.json.

The issue body is untrusted input: it is parsed as JSON, checked field by field,
and only known fields with safe types and sizes are kept. Recipes from the repo
owner or collaborators are added straight away; anyone else's wait until a
maintainer adds the "approved" label.
"""
import json, os, re, pathlib

event = json.loads(pathlib.Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
issue, action = event["issue"], event.get("action")
labels = {l["name"] for l in issue.get("labels", [])}
trusted = issue.get("author_association") in ("OWNER", "MEMBER", "COLLABORATOR")
out = open(os.environ["GITHUB_OUTPUT"], "a")

def finish(status, message=""):
    out.write(f"status={status}\n")
    out.write(f"message={message}\n")
    raise SystemExit(0)

if action == "labeled":
    if event.get("label", {}).get("name") != "approved":
        finish("skip")
elif not trusted:
    finish("wait", "Thanks! A maintainer will check this recipe; adding the \"approved\" label publishes it to the shared recipe book.")

m = re.search(r"```json\s*(\{.*?\})\s*```", issue.get("body") or "", re.S)
if not m:
    finish("error", "I couldn't find the recipe data in this issue. Please use the Share button in the app, which fills it in for you.")
try:
    raw = json.loads(m.group(1))
except ValueError:
    finish("error", "The recipe data in this issue isn't valid. Please share it again from the app without editing the block.")

TYPES = {"Main", "Breakfast", "Side", "Salad", "Soup", "Snack", "Dessert", "Feeding", "Purée", "Finger food"}
STAGES = {"nb", "yi", "s1", "s2", "tod", "pre", "big"}
NKEYS = ("kcal", "p", "c", "f", "fib", "sug", "na")
def text(v, n):
    return v.strip()[:n] if isinstance(v, str) else ""
def num(v, hi):
    return v if isinstance(v, (int, float)) and not isinstance(v, bool) and 0 <= v <= hi else None
try:
    uid = text(raw.get("uid"), 40)
    assert re.fullmatch(r"[a-z0-9]{6,30}", uid), "uid"
    name = text(raw.get("name"), 140); assert name, "name"
    rtype = raw.get("type") if raw.get("type") in TYPES else "Main"
    rec = {"uid": uid, "name": name, "type": rtype,
           "serv": int(num(raw.get("serv"), 40) or 1),
           "lines": [text(x, 300) for x in (raw.get("lines") or [])[:80] if text(x, 300)],
           "ing": [[k, round(float(g), 1)] for k, g in (raw.get("ing") or [])[:60]
                   if isinstance(k, str) and re.fullmatch(r"[a-z0-9]{1,20}", k) and num(g, 5000)],
           "n": {k: num(raw.get("n", {}).get(k), 100000) for k in NKEYS if num((raw.get("n") or {}).get(k), 100000) is not None},
           "st": [text(x, 1000) for x in (raw.get("st") or [])[:40] if text(x, 1000)],
           "fz": 1 if raw.get("fz") in (1, True) else 0,
           "by": text(raw.get("by"), 60), "added": text(raw.get("added"), 20)}
    src = text(raw.get("src"), 500)
    if re.match(r"https?://[^\s\"'<>]+$", src):
        rec["src"] = src
    img = text(raw.get("img"), 500)
    if re.match(r"https://[^\s\"'<>]+$", img):
        rec["img"] = img
    if raw.get("kid") in STAGES:
        rec["kid"] = raw["kid"]
except (AssertionError, TypeError, ValueError, AttributeError) as e:
    finish("error", f"The recipe data didn't pass the checks ({e}). Please share it again from the app.")

path = pathlib.Path("recipes.json")
book = json.loads(path.read_text()) if path.exists() else []
old = next((i for i, r in enumerate(book) if r.get("uid") == uid), None)
if old is not None and book[old] == rec:
    finish("nochange", f"\"{name}\" is already in the shared recipe book.")
if old is None:
    book.append(rec)
else:
    book[old] = rec
path.write_text(json.dumps(book, ensure_ascii=False, indent=1) + "\n")
out.write(f"name={name.replace(chr(10), ' ')}\n")
finish("added", f"Added \"{name}\" to the shared recipe book. It shows up in every version of the app after the site redeploys, usually within a couple of minutes.")
