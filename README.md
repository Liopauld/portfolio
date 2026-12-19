<p align="center">
  <img src="assets/banner.svg" alt="A Japanese city skyline at sunset with a red sun, a train and paper lanterns" width="100%" />
</p>

# Paul Dominic Syparrado · Portfolio

**Live at [liopauld.github.io/portfolio](https://liopauld.github.io/portfolio/)** · [Résumé](https://liopauld.github.io/portfolio/resume.html)

A single-page developer portfolio set in a Japanese city at golden hour: cream
paper, warm ink, one vermilion red, a big setting sun over layered rooftops.
Light mode is the city at dusk; dark mode is the same city at night, with
fireworks. Static HTML, CSS and vanilla JS: no build step, no dependencies.

## What's on the page

- **Hero:** a layered skyline drawn in inline SVG (mountains, spires, pagodas,
  an elevated train, power lines, paper lanterns, a pine and a maple branch),
  with a vertical Japanese line, 白紙から、完成まで。("From a blank page to finished.")
- **Station-board ticker** of skills in English and Japanese.
- **Work:** two live projects shown as large rows with their own scene art,
  [Arckairos](https://arckairos.vercel.app) and
  [HeyFutureJasmine](https://heyfuturejasmine-web.onrender.com). Under them,
  a filterable list of everything else, pulled live from GitHub.
- **Journey, Stack and Contact**, each with a brush-stroke underline and a
  large outlined kanji (作 work, 歩 journey, 技 stack).
- **Buttons** carry a small kanji seal, like a hanko stamp (見 see, 文 letter,
  開 open…). On hover the seal stamps red and an ink brush stroke sweeps in;
  on click a few maple leaves burst out.
- **Résumé** (`resume.html`) in the same style, with a clean black-on-white
  print layout for "Save as PDF".

### Motion

Drifting clouds, falling leaves, the passing train, swaying lanterns, gentle
parallax, tilting project cards and a small red "sun" that follows the mouse.
**Everything is switched off for visitors with `prefers-reduced-motion`**, and
the cursor and tilt effects only apply with a mouse.

### Theme

Light or dark follows the system setting until the visitor picks one. The
choice is saved in `localStorage` (`theme`) and applied before first paint, so
there's no flash. Text colours meet WCAG 4.5:1 contrast in both themes.

## How the project list stays current

`script.js` fetches `api.github.com/users/Liopauld/repos` (cached in
`localStorage` for an hour), then:

- drops forks, archived repos and anything in `BLOCKLIST` (coursework, duplicates);
- leaves out `FEATURED` repos, which already have their own rows;
- merges each repo with a `CURATED` override (name, description, category, tags);
- adds a **Live site** tag and link for repos in `LIVE`, with a separate *Code* button;
- adds `EXTRA` entries for private projects that have a live site (Lumen School);
- shows curated repos plus any repo with a GitHub description, so **new public
  repos appear on their own**;
- falls back to a saved list if GitHub can't be reached.

All text from the API is escaped before it's rendered.

## Structure

```
portfolio/
├── index.html          # homepage, including the inline SVG scenes
├── resume.html         # résumé, with its own print styles
├── styles.css          # tokens, light/dark themes, layout, motion
├── script.js           # live GitHub list, theme, menu, motion effects
├── PRODUCT.md          # who the site is for and what it must say
├── .impeccable/        # design brief for the homepage
└── assets/
    ├── favicon.svg     # red sun over rooftops
    └── banner.svg      # skyline banner used in the READMEs
```

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Deploy

GitHub Pages serves the `main` branch root at
`https://liopauld.github.io/portfolio/`. Push to `main` and it rebuilds in a
minute or two.
