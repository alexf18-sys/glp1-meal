"""Builds the website (an installable, offline-capable PWA) from build/index.html into the repo root:
  ./              Marisa & Alex's household
  ./sean&alexa/   Sean & Alexa's household, with Amelia
  ./family/       forwards old links to sean&alexa
Each household saves to data/<id>.json in the repo once a device is connected with a GitHub token.
Never touches recipes.json (shared recipes), photos/ or data/. Run it through build.sh."""
import json, pathlib, shutil
root = pathlib.Path(__file__).parent
src = (root / "build/index.html").read_text()

def build(out, name, short, desc, cache, flags, shared_url, icons="icons"):
    out.mkdir(parents=True, exist_ok=True)
    head = f"""<script>window.STANDALONE=1;{flags}window.SHARED_URL={json.dumps(shared_url)}</script>
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#173f2b">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="{short}">
<link rel="apple-touch-icon" href="{icons}/apple-touch-icon.png">
<link rel="icon" type="image/png" href="{icons}/icon-192.png">
"""
    html = src.replace("<title>GLP-1 meal library</title>", f"<title>{name}</title>", 1)
    i = html.index('<meta name="viewport"'); j = html.index(">", i) + 1
    html = html[:j] + "\n" + head + html[j:]
    html = html.replace("</body>", "<script>if('serviceWorker' in navigator)addEventListener('load',()=>{const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)location.reload()});navigator.serviceWorker.register('sw.js').catch(()=>{})})</script>\n</body>")
    (out / "index.html").write_text(html)
    (out / "manifest.webmanifest").write_text(json.dumps({
      "name": name, "short_name": short, "start_url": "./#today", "scope": "./",
      "display": "standalone", "background_color": "#ffc93c", "theme_color": "#ffc93c", "description": desc,
      "icons": [{"src": f"{icons}/icon-192.png", "sizes": "192x192", "type": "image/png"},
                {"src": f"{icons}/icon-512.png", "sizes": "512x512", "type": "image/png"},
                {"src": f"{icons}/icon-512-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}],
      "shortcuts": [{"name": "Meal planner", "url": "./#planner"}, {"name": "Grocery list", "url": "./#grocery"}]
    }, indent=1))
    # cache-first for the app; network-first for the shared recipe book so new recipes show up
    (out / "sw.js").write_text(f"""const C='{cache}',CORE=['./','index.html','manifest.webmanifest','{icons}/icon-192.png','{icons}/icon-512.png','{icons}/apple-touch-icon.png'];
self.addEventListener('install',e=>{{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)));self.skipWaiting()}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('{cache.split('-')[0]}-')).map(x=>caches.delete(x)))));self.clients.claim()}});
self.addEventListener('fetch',e=>{{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 if(e.request.mode==='navigate'||/\\.html$|recipes\\.json/.test(new URL(e.request.url).pathname)){{e.respondWith(fetch(e.request).then(r=>{{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}}).catch(()=>caches.match(e.request)));return}}
 e.respondWith(caches.match(e.request).then(hit=>{{const net=fetch(e.request).then(r=>{{if(r.ok||r.type==='opaque'){{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}}return r}}).catch(()=>hit);return hit||net}}))}});
""")
    print("built", out)

def hh(id, name, title, ls, kids):
    return "window.FAMILY=1;window.HH=" + json.dumps({"id": id, "name": name, "title": title, "ls": ls, "kids": kids}) + ";"

base = root.parent.parent
build(base, "GLP-1 meal library", "GLP-1 Meals", "Marisa & Alex's high-protein GLP-1 meals, planner and grocery list, with room for children's foods.",
      "glp1-v11", hh("marisa-alex", "Marisa & Alex", "GLP-1 meal library", "glp1h-", []), "./recipes.json")
build(base / "sean&alexa", "Sean & Alexa's meals", "Family Meals",
      "Meals for Sean & Alexa, and baby-to-kid foods for Amelia, with planners, grocery lists and nutrition.",
      "glp1s-v8", hh("sean-alexa", "Sean & Alexa", "Family meal library", "glp1f-", [{"id": "am", "name": "Amelia", "own": True}]) + "window.PHOTO_BASE='../photos/';",
      "../recipes.json", icons="../icons")
# old /family/ links: retire that service worker and forward to the new address
fam = base / "family"; fam.mkdir(exist_ok=True)
for f in fam.iterdir():
    f.unlink()
(fam / "index.html").write_text("""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sean &amp; Alexa's meals</title>
<!-- The family edition moved to ../sean&alexa/; this page forwards old links and bookmarks. -->
<meta http-equiv="refresh" content="0; url=../sean%26alexa/">
<script>if('serviceWorker' in navigator)navigator.serviceWorker.getRegistrations().then(rs=>rs.forEach(r=>r.scope.endsWith('/family/')&&r.unregister()));location.replace('../sean%26alexa/'+location.hash)</script>
</head><body><p>This page has moved: <a href="../sean%26alexa/">open Sean &amp; Alexa's meals</a>.</p></body></html>
""")
(fam / "sw.js").write_text("""// Retires the old family-edition service worker: clears its cache, unregisters, and reloads open pages.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('glp1f-'))await caches.delete(k);await self.registration.unregister();for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url)})()));
""")
# claude.ai versions send grocery items through this page
shutil.copy(root / "src/send.html", base / "send.html")
