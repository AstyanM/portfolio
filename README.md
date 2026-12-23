<p align="center">
  <img src="public/favicon.svg" width="80" alt="AM Logo" />
</p>

<h1 align="center">Astyan Martin — Portfolio</h1>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro_5-BC52EE?logo=astro&logoColor=fff">
  <img alt="React" src="https://img.shields.io/badge/React_19-61DAFB?logo=react&logoColor=000">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=fff">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=fff">
  <img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub_Pages-222?logo=github&logoColor=fff">
</p>

<p align="center">
  Bilingual (EN/FR) portfolio website showcasing engineering and research projects<br>in deep learning, NLP, signal processing, security, embedded systems and web development.
</p>

<p align="center">
  <a href="https://astyanm.github.io/portfolio/"><strong>View Live Site &rarr;</strong></a>
</p>

---

## Features

- **Bilingual (EN/FR)** — Locale-prefixed routing (`/en/projects/...`, `/fr/projets/...`), language switcher, localized metadata and `hreflang` alternates
- **Dark / Light mode** — Class-based Warm Stone & Amber theme with OS preference detection and theme-synced SVG covers
- **Project showcase** — 13 published bilingual projects with spotlight section, tag/year filtering and similar-project recommendations
- **Rich markdown** — LaTeX equations (KaTeX), Shiki syntax highlighting with copy buttons, automatic video embedding, and figure captions
- **Project detail pages** — Executive summary, key impact metrics, table of contents, reading progress bar, image lightbox, conclusion, and appendices (repository tree, bibliography, downloadable PDFs)
- **Animations** — Scroll-triggered animations, View Transitions, and typewriter effect with `prefers-reduced-motion` support
- **Optimized images** — Custom Sharp image pipeline at build time with WebP conversion and automatic fallback for oversized images
- **SEO & RSS** — Auto-generated sitemap, JSON-LD structured data, dynamic font preloading, and dated RSS feed (`/rss.xml`)
- **Automated CI checks** — Astro & TypeScript type-checking plus strict Linux link/asset verification on `dist/` before deploying

## Tech Stack

| Category | Technologies |
|---|---|
| Framework | Astro 5, React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 3.4, CSS custom properties, `@fontsource-variable` |
| Content | Markdown / MDX, Zod schema validation |
| Math | `remark-math`, `rehype-katex` |
| Animations | Framer Motion, CSS animations, Astro View Transitions |
| Icons | `lucide-react` |
| Images | Sharp (custom service with WebP fallback) |
| Quality & CI | `@astrojs/check`, `tsc`, `scripts/verify-dist.mjs`, GitHub Actions |
| Deployment | GitHub Pages (`/portfolio/`) |

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Installation

```bash
git clone https://github.com/AstyanM/portfolio.git
cd portfolio
npm install
```

### Scripts

```bash
npm run dev        # Start local development server
npm run check      # Run Astro and TypeScript type checks
npm run build      # Build static site into dist/
npm run verify     # Verify all built links, assets, public/ ASCII paths, and rss.xml
npm run preview    # Preview production build locally
```

## Project Structure

```text
.
├── .github/workflows/deploy.yml # CI check, build, dist verification, and GitHub Pages deploy
├── public/                      # Static assets (CVs, favicons, PDFs, videos, SVGs — ASCII names only)
├── scripts/
│   ├── invert_logo_colors.py    # Utility to generate light/dark school logos
│   └── verify-dist.mjs          # Strict Linux-compatible link & asset verifier for dist/
└── src/
    ├── assets/images/projects/  # Project images & transparent cover SVGs (optimized at build)
    ├── components/
    │   ├── astro/               # Server-rendered components (Appendix, BaseHead, Timeline, etc.)
    │   └── react/               # Interactive islands (Header, Lightbox, ProjectGrid, TOC, etc.)
    ├── content/
    │   ├── config.ts            # Zod content collection schema
    │   └── projects/{en,fr}/    # Bilingual project markdown pairs
    ├── i18n/
    │   ├── ui.ts                # Translation dictionary
    │   └── utils.ts             # Routing & i18n helpers
    ├── layouts/
    │   ├── BaseLayout.astro     # Main layout with View Transitions
    │   └── ProjectLayout.astro  # Project detail layout
    ├── lib/
    │   └── tags.ts              # 2-axis tag taxonomy, labels & helpers
    ├── pages/
    │   ├── en/                  # English routes (/en, /en/projects/...)
    │   ├── fr/                  # French routes (/fr, /fr/projets/...)
    │   ├── index.astro          # Redirect to default locale
    │   ├── 404.astro            # Error page
    │   └── rss.xml.ts           # RSS feed endpoint
    ├── plugins/                 # Custom rehype plugins (base-url, figure-caption, video)
    ├── services/                # Custom Sharp image service (image-service.mjs)
    ├── styles/global.css        # Design tokens, dark mode & prose styles
    └── consts.ts                # Allowed project tags
```

## Adding a Project

1. Create symmetric markdown files in `src/content/projects/fr/{slug}.md` and `src/content/projects/en/{slug}.md` with the **same filename**.
2. Add the frontmatter (validated by Zod in `src/content/config.ts`):

```yaml
---
title: "Project Title"          # required
lang: en                        # en | fr
description: "Full project description"
cardDescription: "Short one-liner for project cards"
year: 2026
month: 12
tags: ["llm-nlp", "web-app"]    # exact IDs from src/lib/tags.ts
cover: "../../../assets/images/projects/{slug}/cover.svg"
teamSize: 2
liveUrl: "https://example.com"
repoUrl: "https://github.com/AstyanM/..."
repoPrivate: false
draft: false
summary: "Accessible overview for non-specialists."
impact:
  - value: "95%"
    label: "Accuracy"
conclusion: "Closing remarks displayed in a dedicated section."
appendix:
  structure:
    description: "Repository overview"
    tree: |
      project/
      └── src/
  sources:
    - authors: "Doe, J."
      year: 2024
      title: "Paper Title"
      publisher: "Journal"
      url: "https://example.com/paper"
  documents:
    - title: "Report"
      description: "Full PDF report"
      url: "/images/projects/{slug}/report.pdf"
      type: pdf
---
```

3. Place raster images and transparent `cover.svg` in `src/assets/images/projects/{slug}/` and reference raster images with **relative paths**: `![alt](../../../assets/images/projects/{slug}/image.png)`.
4. Place downloadable PDFs, videos, or inline-linked SVGs in `public/images/projects/{slug}/` using **ASCII-only filenames** (no accents or spaces, to prevent Unicode NFD/NFC 404s on GitHub Pages) and reference them with root-relative paths (`/images/projects/{slug}/file.pdf`).
5. Run `npm run check && npm run build && npm run verify` before pushing.

## Deployment

The site deploys automatically to GitHub Pages on every push to `main` via `.github/workflows/deploy.yml`, gated by `npm run check`, `npm run build`, and `npm run verify`.

```js
// astro.config.mjs
site: 'https://astyanm.github.io'
base: '/portfolio/'
```

## Author

**Astyan Martin** — Engineering Student (École Centrale de Lille)

- [GitHub](https://github.com/AstyanM)
- [LinkedIn](https://linkedin.com/in/astyan-martin)
- [Portfolio](https://astyanm.github.io/portfolio/)
