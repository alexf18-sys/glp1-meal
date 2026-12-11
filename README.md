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

- App: https://alexf18-sys.github.io/glp1-meal/
- Family edition (Sean & Alexa, plus Amelia's baby and kid foods): https://alexf18-sys.github.io/glp1-meal/family/

Every push to `main` redeploys through `.github/workflows/pages.yml`.

## Family edition

`/family/` has a switcher at the top for **Sean & Alexa** (shared favorites, planner and grocery list) and **Amelia**. Amelia's side is a separate database of about 950 foods from newborn milk feeds to big-kid meals, filterable by age and allergen, with nutrition compared to her age group's needs. Everything is saved on the device it was used on.

## Shared recipe book

Any version can add a recipe by pasting it (or a whole web page) into **Add a recipe**. It's saved on that device straight away. **Share to the family recipe book** opens a GitHub issue with the recipe filled in; `.github/workflows/add-recipe.yml` checks it and adds it to `recipes.json`, then redeploys the site, so it shows up for everyone.

- Issues from the repo owner or collaborators are added automatically. Add Sean and Alexa as collaborators so theirs are too.
- Anyone else's issue waits until a maintainer adds the `approved` label.
