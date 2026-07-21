# Paul Dominic Syparrado — Portfolio

A fast, single-page developer portfolio that pulls my repositories **live from
the GitHub REST API** ([@Liopauld](https://github.com/Liopauld)). No build step,
no dependencies — just static HTML, CSS, and vanilla JS.

## How the project list stays current

`script.js` fetches `api.github.com/users/Liopauld/repos` on page load, then:

- drops forks, archived repos, and a `BLOCKLIST` (coursework / duplicates);
- merges each repo with a `CURATED` override (polished description, badge,
  category, custom tags) when one exists;
- shows curated repos plus any repo that has a GitHub description, so a **new
  repo appears automatically**;
- falls back to a small cached list if the API is unreachable or rate-limited.

Stars, primary language, and "updated N ago" are read live from the API.
Only **public** repos appear (the API doesn't expose private ones), so private
projects like HeyFutureJasmine won't show until they're made public.

## Structure

```
portfolio/
├── index.html      # markup + section structure
├── styles.css      # all styling (dark theme, grid background, animations)
├── script.js       # project/skill data + interactions
└── assets/
    └── avatar.png  # profile image
```

## Featured projects (curated)

| Project          | What it is                                        | Stack | Visibility |
| ---------------- | ------------------------------------------------- | ----- | ---------- |
| ChiliScope       | ML system predicting chili heat from flowers      | FastAPI · Python · React | public |
| CircuitVision    | Electronics marketplace (web + mobile via Capacitor) | React · Capacitor · Express | public |
| ITPathfinder     | AI career-guidance platform (monorepo)            | Next.js · Prisma · PostgreSQL | public |
| SchedEase        | Class & room scheduling with role-based dashboards | React · Express · MySQL | public |
| HimigHub         | Music-focused web platform                        | React · Node | public |
| HeyFutureJasmine | Themed time-capsule with timed letter delivery    | React · Express · MongoDB · BullMQ | **private** |
| graphicore       | Browser-based graphics / image editor             | JavaScript · Canvas | **private** |

Edit the `CURATED` and `SKILLS` objects in `script.js` to add or reorder work.
Curated entries for private repos are kept ready — they'll appear the moment
those repos are made public.

## Run locally

Open `index.html` directly, or serve it:

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Deploy (GitHub Pages)

1. Push this folder to a repo (e.g. `Liopauld/portfolio`).
2. **Settings → Pages → Source: `main` / root.**
3. Your site goes live at `https://liopauld.github.io/portfolio/`.
