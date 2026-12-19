# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary audiences, weighted equally:

- **Recruiters and hiring managers** screening Paul for internships or junior developer roles. They skim quickly, often on a phone, and need proof of real shipped work. Job: decide whether to reach out. Desired action: email Paul or open the résumé.
- **Freelance clients** (small businesses, founders) who may hire Paul to build something. Job: judge whether he can deliver a complete, working product. Desired action: email Paul about a project.

## Product Purpose

A personal developer portfolio for Paul Dominic Syparrado, an IT student at the Technological University of the Philippines (Taguig) and full-stack developer. It exists to turn a visit into contact for a job or freelance project. Success is a visitor who understands within seconds what Paul builds, sees credible evidence, and gets in touch.

## Positioning

Paul ships whole products, not tutorial apps: he takes projects from an empty repo to a working, deployed system with auth, roles, admin tools, and background jobs, in real-world domains with real business rules (payroll, scheduling, marketplaces, school assessment). Distinguishing claims, all backed by projects:

- End-to-end delivery across web, mobile, and backend: React and Next.js front ends, Express and FastAPI back ends, Capacitor mobile builds.
- Real-world domains: Arckairos (studio projects, scheduling, payroll), SchedEase (academic scheduling), CircuitVision (marketplace), Lumen School (learning and assessment).
- Applied ML and AI: ChiliScope predicts chili heat from flower morphology; Gemini-powered features in Arckairos and LifeSync.

## Operating Context

- Visitors arrive from a résumé, a job application, LinkedIn, the GitHub profile README (`github-profile/README.md`, mirrored to `Liopauld/Liopauld`), or a shared link (so the social preview image matters).
- The printable résumé page (`resume.html`) is used to save a PDF.
- Hosted on GitHub Pages at https://liopauld.github.io/portfolio/ from the `main` branch root of `Liopauld/portfolio`.

## Capabilities and Constraints

- Static HTML, CSS, and vanilla JavaScript; no build step, no dependencies. Must keep running on GitHub Pages.
- The project list is fetched live from the GitHub REST API (`api.github.com/users/Liopauld/repos`), with curated overrides, a blocklist, a 1-hour localStorage cache, and a static fallback when the API is unreachable or rate-limited. New public repos with descriptions appear automatically.
- The API only exposes public repos. Private work (Arckairos, Lumen School) must be presented as hand-written case studies without a code link; link a live demo where one exists.
- Repo text from the API is untrusted and must be escaped before rendering.
- Featured private projects approved for the site: **Arckairos** (live demo: https://arckairos.vercel.app) and **Lumen School**. Trexure is not to be featured.
- Coursework and duplicate repos stay hidden (see `BLOCKLIST` in `script.js`).
- **Open decisions:** Paul's year level or expected graduation date, and his LinkedIn URL. He approved showing both but has not supplied them yet; do not invent them.

## Brand Commitments

- Name as shown: Paul Dominic Syparrado (résumé uses Paul Dominic A. Syparrado). GitHub handle: @Liopauld. Contact email: paulrainiel01@gmail.com.
- Status: student and full-stack developer based in Taguig City, Philippines.
- Availability: currently open to internships, jobs, and freelance work. The site may say so.
- Avatar: `assets/avatar.png`.

## Evidence on Hand

- Public repos with curated write-ups in `script.js`: ChiliScope, CircuitVision, ITPathfinder (repo `ITLec`), SchedEase, HimigHub, HeyFutureJasmine. Newer public repos: pracsalon (salon booking starter), LifeSync (fork; JavaFX + Gemini AI life coach, team project).
- Private projects approved for case studies: Arckairos (Next.js, strict TypeScript, Prisma/PostgreSQL, Argon2id auth, scheduling, documents, payroll, Gemini adapter; seeded with fictional demo data) and Lumen School (React, TypeScript, Vite, Express, MongoDB; learning and assessment).
- Screenshots of Arckairos and Lumen School are approved for use; they use fictional demo data. None have been captured yet.
- Education: Technological University of the Philippines, Taguig (IT, present); Taguig Science High School (STEM senior high).
- Absent, do not fabricate: testimonials, client names, employment history, metrics, stars or user counts beyond what the GitHub API reports, awards.
- Missing asset: `assets/og.png` (1200×630 social preview) is referenced in `index.html` but does not exist.

## Product Principles

1. Show, don't claim: every assertion about skill points to a project a visitor can open, run, or read about.
2. Speed to signal: a recruiter skimming on a phone grasps who Paul is, what he builds, and how to reach him within the first screen.
3. Stays current on its own: public work appears automatically from GitHub; curation adds polish but is never required for a repo to show.
4. Honest about private work: private projects are described plainly, with demos or screenshots, and never link to code a visitor can't open.
5. Contact is always one step away.

## Accessibility & Inclusion

No specific standard requested. Baseline: WCAG 2.2 AA contrast, keyboard-navigable, respects `prefers-reduced-motion`, readable on small phones, and the résumé prints cleanly.
