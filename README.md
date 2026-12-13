# Animal Hunt – cooperative map game

Whole-class hide-and-seek on the school map. Vanilla JS + Vite, `clr.css`, Phosphor icons, Cardbox v3 SFX.

## Run
```
npm install
npm run dev
npm run build
```

## Add the images
- `images/` – place images (school rooms). File name = place name (`music-room.png`). Switch on at least 8; 8 random ones are on the board each game.
- `animals/` – animal images. File name = animal name (`dog.png`). Switch on 2–8 on the settings screen.
- `.png`, `.webp` and `.jpg` all work. Restart `npm run dev` after adding files.

## How it plays
- The selected animals hide under random places (one animal per place, the other places are empty).
- The target animal shows in the header (tap it to see it big again). Students take turns guiding the arrow with **Go straight**, **Turn left**, **Turn right** (↩ sends the arrow back to the start circle).
- Standing on a square makes that place wobble. Tap it to peek: if it's the target it stays open with a check mark and the next target comes up; if it's another animal or nothing it hides again and the place gets a **?** badge ("already checked" — it looks the same either way, so it never gives the answer away). Places with a ? can still be turned over again (an animal there may be needed later), but that costs a try; the ? turns into a check once that animal is found.
- The arrow stays where it is (no teams). After a peek it has to move before the next one.
- Find every animal in the order the targets come up to finish. The end screen shows the order and the number of tries.

## Deploy (GitHub Pages)
1. Push to `main`.
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Check the **Actions** tab: "Deploy to GitHub Pages" must be green (add `workflow_dispatch:` under `on:` for a manual Run button).
