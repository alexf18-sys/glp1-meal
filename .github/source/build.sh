#!/bin/sh
# Rebuilds the website in the repo root, and the claude.ai pages in build/. Needs Node and Python 3.
set -e
cd "$(dirname "$0")"
[ -d node_modules ] || npm ci --silent
npx esbuild src/3d/index.js --bundle --minify --format=iife --target=es2021 --legal-comments=none --log-level=warning --outfile=../../3d/kitchen.js
python3 src/patch.py
python3 build_standalone.py
python3 build_artifacts.py
