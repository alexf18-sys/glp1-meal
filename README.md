# GLP-1 meal library: standalone app

This folder is a complete, installable web app (a "PWA"). It works offline after the first visit and keeps each person's plan, grocery list and favorites on their own device.

## Put it online (pick one, all free)

- **Netlify Drop:** go to https://app.netlify.com/drop and drag this whole folder onto the page. You get a link in seconds.
- **GitHub Pages:** put these files in a repository, then Settings → Pages → deploy from the main branch.
- **Cloudflare Pages:** Workers & Pages → Create → Pages → Upload assets → upload this folder.

## Install it from that link

- **iPhone/iPad:** open the link in Safari → Share → Add to Home Screen.
- **Android:** open in Chrome → ⋮ → Install app.
- **Windows/Mac:** open in Chrome or Edge → click the install icon in the address bar (or ⋮ → Cast, save and share → Install page as app). On a Mac in Safari: File → Add to Dock.

Note: this copy does not sync between devices. The version hosted on claude.ai syncs for people signed in to Claude.

## Rebuild

From the project folder: `python3 build_standalone.py` then `node render_icons.js`.

## Live site

- Main app (no cheese): https://alexf18-sys.github.io/glp1-meal/
- Cheese edition: https://alexf18-sys.github.io/glp1-meal/cheese/

Every push to `main` redeploys through `.github/workflows/pages.yml`.
