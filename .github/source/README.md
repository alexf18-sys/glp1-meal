# App source

The files to edit. Everything the website serves as `index.html`, `sean&alexa/`, `family/`, `sw.js`, `manifest.webmanifest`, `send.html` and `3d/kitchen.js` is built from here, so don't edit those by hand. This folder isn't served on the website.

## Build

Needs Node and Python 3. From the repo root:

    .github/source/build.sh

This rebuilds the website in place and writes the two claude.ai pages to `.github/source/build/` (`main.html` and `sa.html`; each is uploaded to its artifact as `index.html`). It never changes `recipes.json`, `photos/` or `data/`.

Before releasing a change, raise the two cache names in `build_standalone.py` (`glp1-v…` and `glp1s-v…`) so installed apps pick it up, then run `node .github/tests/history.test.js`.

## What's where

- `src/base.html`: the original page. `src/patch.py` applies every later change to it, in order, and inserts the other `src/` files. It stops with an error if the text it expects to replace isn't there.
- `src/ghsync.js`, `merge.js`, `history.js`, `favsync.js`: saving, syncing and combining changes from several devices.
- `src/kids.js`, `kidcore.js`, `ui_kid.js`: baby and kid foods. `src/parse.js`, `ui_add.js`: adding a recipe.
- `src/stage.js`, `stage.css`, `src/3d/`: the 3D kitchen.
- `build_standalone.py`: the website and its two households. `build_artifacts.py`: the claude.ai pages.
- `render_icons.js`: the app icons (needs Playwright).

## After adding recipe photos

1. Run `build.sh`; it picks up whatever is in `photos/`.
2. For the claude.ai pages, run `photo_sheets.py` (needs Pillow) and upload `build/ph/` with the page.
3. For the 3D dishes, run the scripts in `dish3d/` in number order (they need torch, transformers, opencv-python, scipy and Pillow), then upload `3d/` to the artifacts too.
