# Lucky Llemos — Professional portfolio

A standalone, responsive portfolio for a Lead AI Developer and Full Stack Engineer. The website uses vanilla HTML, CSS and JavaScript so the active experience does not require the legacy React application's dependencies.

**Live:** https://foxcyloxcy.github.io/some3L_portfolio/

## Preview locally

From the repository root:

```sh
python3 -m http.server 4173
```

Open http://localhost:4173/. Force a design mode with `?theme=day` or `?theme=night`; otherwise the palette follows Philippines local time.

## Content and interactions

- Original coffee-inspired day / night themes, live Philippine clock, and the existing Strava highlights.
- Photo-free, centered text-first hero with the existing professional tagline and project/contact links.
- Visual project gallery, category filtering, and an expanded case-study spotlight.
- Engineering ecosystem with links into matching case studies; illustrative flows are deliberately generic, not employer architecture diagrams.
- Public contact email and a mail-client draft form. There is no form backend, stored submission, tracking or automatic send.
- Updated one-page résumé in `assets/Lucky-Llemos-Resume.pdf`; generated from the existing public career history and current portfolio. It omits the old phone number. To regenerate, install `reportlab` and run `python3 scripts/build_resume.py`.

## Preview artwork

- `assets/portfolio-favicon.png` and `assets/portfolio-social.jpg`: simple LL lettermark and a text-only social preview, with no portrait.
- `payple-preview.jpg`: existing Payple product screenshot.
- `assets/project-element.webp`: actual calculator screenshot from `foxcyloxcy/periodic-table-calculator/docs/evidence/nacl-clear.png`.
- `assets/project-luckyme.webp`: screenshot of the pinned original public LuckyMe application, captured from an isolated local server and seeded with synthetic sample records. It does not represent the latest production UI or actual shop records.
- Reloved, TalentSage and Audio Recording artwork: optimized copies of existing repository assets.
- Other tiles are explicitly labeled workflow illustrations instead of fabricated screenshots, and no employer configuration or business/customer records are displayed.

## QA

```sh
python3 tests/test_portfolio.py
```

The pull-request workflow additionally checks the hero, navigation, filters, spotlight, ecosystem, contact draft validation and résumé at desktop, tablet and mobile sizes in both themes. It records screenshots and Lighthouse lab comparisons against the live pre-change `gh-pages` commit (`24a96bd`). Results are available in the GitHub Actions summary and `portfolio-qa` artifact. Lab scores are not real-user field metrics.

## Deployment

The existing production site is served from the separate `gh-pages` branch. This improvement is reviewed against `main`. After approval/merge, publish the approved static files and their local assets to the existing Pages branch, preserving its existing deployment configuration; do not use the legacy Vite deploy script for this standalone page without checking its output.

The older React implementation and related assets remain in the repository for historical reference.


## Interactive project walkthroughs

Each of the nine remaining portfolio project cards includes a **How it works · 3D** link. The homepage stays dependency-free; a dedicated React 18 + Vite page under `lab/` loads a shared React Three Fiber / Three.js renderer, with a keyboard-accessible 2D alternative.

```sh
npm ci --legacy-peer-deps
npm run lab:dev
npm run lab:test
npm run lab:build
```

The renderer uses independent service graphs in `lab/src/workflows/`, one per project. Each defines connected services and alternate event routes; requests can branch, return to a previous service, or stop for review. A packet animates along the active edge. Visitors can run, pause, replay, inspect services independently, and see synthetic event payloads. The 2D view uses the same graph. Reduced-motion users start paused. The original telephony graph is preserved. Public project documentation informs LuckyMe, Payple, the element calculator, Audio Recording, and Commercial Affiliation; the employer case studies and document extractor are conceptual examples. No live production data or external calls are used. The former separate lab scenarios, the Skills section, and the Space Impact portfolio listing have been removed. Existing links to the earlier voice, architecture, document and laundry lab tabs resolve to the new project walkthroughs.

The PR workflow validates the project data, builds and uploads `portfolio-lab-build`, exercises all nine projects at three viewport widths in both themes, and tests all nine desktop 3D scenes plus a mobile 3D scene in Chromium. Publish the artifact contents to `gh-pages/lab/` alongside the main page changes, removing obsolete built assets. Keep feature commits separate and use a merge commit rather than squash.
