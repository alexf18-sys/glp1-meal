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

Each household saves to `data/<household>.json` in this repo, so every device opens the same plans, favorites, grocery lists and children (see "Saving to GitHub" below).

## Rebuild

Run `.github/source/build.sh`. The files to edit are in `.github/source/`; see the README there.

## Live site

- Marisa & Alex: https://alexf18-sys.github.io/glp1-meal/
- Sean & Alexa (with Amelia): https://alexf18-sys.github.io/glp1-meal/sean&alexa/ (the old `/family/` link forwards there)

Every push to `main` redeploys through `.github/workflows/pages.yml`, except saves to `data/`, which the app reads straight from GitHub.

## Households and children

Each household has a switcher at the top: the adults (shared favorites, planner and grocery list) and one button per child. The gear button opens **Children**: rename or remove a child, set their age, or add another. A household can have no children and add them later. Each extra child either has their own favorites, planner and grocery list, or shares the first child's. Children get a separate database of about 950 foods, from newborn milk feeds to big-kid meals, with age-based nutrition targets.

## Saving to GitHub

Click the status line at the bottom of the sidebar ("Saved on this device · Connect GitHub"), then paste a GitHub fine-grained token:

1. GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token.
2. Repository access: Only select repositories → `alexf18-sys/glp1-meal`.
3. Repository permissions → Contents: Read and write.

Do this once on each device. The token stays in that browser only. Devices without a token still show what's saved, but their changes stay on that device. When two devices change the same person's plan, the changes are combined; if both changed the same thing, the newer change wins.

**This repository is public, so anyone can read the saved plans, favorites, and children's names and ages.**

## Shared recipe book

Any version can add a recipe by pasting it (or a whole web page) into **Add a recipe**. It's saved on that device straight away. **Share to the family recipe book** opens a GitHub issue with the recipe filled in; `.github/workflows/add-recipe.yml` checks it and adds it to `recipes.json`, then redeploys the site, so it shows up for everyone.

- Issues from the repo owner or collaborators are added automatically. Add Sean and Alexa as collaborators so theirs are too.
- Anyone else's issue waits until a maintainer adds the `approved` label.
