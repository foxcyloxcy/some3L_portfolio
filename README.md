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


## Interactive engineering lab

The live homepage stays dependency-free. Its lab links open a separate React 18 + Vite bundle under `lab/`; individual simulations load on demand. The architecture demo defaults to accessible 2D controls and only fetches React Three Fiber / Three.js when visitors select 3D.

```sh
npm ci --legacy-peer-deps
npm run lab:dev
npm run lab:test
npm run lab:build
```

- Voice: deterministic booking, timeout, and handoff with event trace.
- Architecture: inspectable service topology and traceable routes in 2D and optional interactive 3D.
- Documents: synthetic receipt text and extraction fixtures, field inspection and arithmetic validation; not live OCR.
- LuckyMe: sample transactions, cycles, and detergent/fabcon count reconciliation; no live data.

All demo data is synthetic, in memory, and never submitted to an external service. React state drives the interaction; no server actions, API credentials, microphone access or live AI calls. The PR workflow builds and uploads `portfolio-lab-build`, exercises each lab at three viewport widths in both themes, and tests desktop WebGL using Chromium. Publish the artifact contents to `gh-pages/lab/` (not the uncompiled source) alongside the main page changes. Keep the feature commits separate; use a merge commit rather than squash when merging.
