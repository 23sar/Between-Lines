# Between Lines

A quiet, minimalist bilingual literary archive for poetry and reflections in Hindi and English — built with Astro 7 and static Markdown content collections.

**Live site:** https://between--lines.pages.dev

---

## Screenshots

### Homepage
![Between Lines homepage on desktop](screenshots/home-desktop.png)

### About Page
![Between Lines About page on desktop](screenshots/about-desktop.png)

### Poetry Archive & Full-Text Search
![Between Lines Poems archive](screenshots/poems-archive.png)

### Collections
![Between Lines Collections page](screenshots/collections.png)

### Reading Page (Hindi — Devanagari)
![Hindi reading page with Tiro Devanagari Hindi typography](screenshots/reading-hindi.png)

### Mobile Views
| Homepage | About | Hindi Reading |
| :---: | :---: | :---: |
| ![Homepage mobile](screenshots/home-mobile.png) | ![About mobile](screenshots/about-mobile.png) | ![Hindi reading page mobile](screenshots/reading-hindi-mobile.png) |

---

## What Between Lines Is

**Between Lines** is a personal literary journal designed to feel like a calm printed page rather than a noisy social feed. It gathers poems, reflections, essays, stories, and quiet fragments in one central archive with no database, no ads, and no distractions.

Every piece is stored as a plain Markdown file with validated metadata, keeping the writing portable and easy to maintain over time.

---

## Key Features

- **Minimalist paper-inspired editorial design** with light paper tones (`#f7f7f4`), ink typography (`#191917`), and generous reading margins.
- **Bilingual & multi-script typography:**
  - **English** — `DM Serif Display` for headings, `Source Serif 4` for reading prose, and `DM Sans` for UI labels.
  - **Hindi (Devanagari, `script: deva`)** — `Tiro Devanagari Hindi` with `lang="hi"` (selected after comparing Amita, Tiro Devanagari Hindi, and Mukta).
  - **Hindi (Romanized / Latin, `script: latn`)** — Latin reading serif with `lang="hi-Latn"`.
- **Line-break fidelity:** Single line breaks written in Markdown drafts are preserved across reading pages (`white-space: pre-line`), while blank lines cleanly separate stanzas and paragraphs.
- **Full-text client-side search:** Archive search matches titles, tags, and the complete body text of every poem or reflection — plus filters by language and type, live result counts, and a one-click **Clear filters** button.
- **Themed Collections:** Related pieces can be grouped into curated series using a shared `collection` field in frontmatter.
- **Draft safety:** Pieces marked `draft: true` appear in local development (`npm run dev`) for previewing, and are excluded from production builds (`npm run build`).
- **Static & fast:** Zero-JS-by-default Astro output deployed to Cloudflare Workers static assets.

---

## Supported Languages & Writing Formats

| Field | Allowed Values | Purpose |
| :--- | :--- | :--- |
| `type` | `poem`, `essay`, `reflection`, `story`, `note` | Routes poems to `/poems/` and other forms to `/writings/`. |
| `language` | `en`, `hi` | Marks the language of the piece. |
| `script` | `deva`, `latn` *(optional)* | Distinguishes Devanagari Hindi from Romanized Hindi. Auto-detected if omitted. |
| `draft` | `true` / `false` | Defaults to `true`. Only `false` is included in production builds. |
| `featured` | `true` / `false` | Highlights the piece in the homepage **Featured** section. |
| `collection` | string *(optional)* | Groups related pieces on `/collections/`. |
| `tags` | list of strings | Topics indexed for search and displayed on reading pages. |
| `description` / `excerpt` | string *(optional)* | Used on cards and page metadata (falls back to opening lines). |

---

## Collections & Content Organization

All writings live in a single flat folder:

```text
src/content/writings/
```

Pieces are organized through frontmatter metadata rather than nested subfolders. Current collections include:

- **Unspoken Silence** — silence, loss, distance, and being unheard.
- **Inner Weight** — fear, expectations, self-reflection, and quiet struggle.
- **Dreams & Quiet Nights** — dreams, night skies, rain, and hope.

---

## Technology Stack

- **Framework:** [Astro](https://astro.build/) `^7.4.4` (`output: "static"`)
- **Language:** TypeScript `^5.9.3`, HTML, CSS, and minimal vanilla client JavaScript
- **Content:** Astro Content Collections with Zod schema validation (`src/content.config.ts`)
- **Typography:** Google Fonts (`DM Serif Display`, `Source Serif 4`, `DM Sans`, `Tiro Devanagari Hindi`)
- **Deployment:** Cloudflare Workers static assets (`wrangler.jsonc`)
- **Runtime requirement:** Node.js `>=22.23.4`

---

## Project Structure

```text
between-lines-starter/
├── public/
│   └── robots.txt              # Search engine rules
├── screenshots/                # Desktop & mobile previews used in this README
├── src/
│   ├── components/
│   │   ├── SiteFooter.astro    # Shared footer
│   │   ├── SiteHeader.astro    # Shared header & mobile menu toggle
│   │   └── WritingCard.astro   # Card with preview excerpt, collection & search index
│   ├── content/
│   │   └── writings/           # All poems & writings (Markdown + frontmatter)
│   ├── layouts/
│   │   └── BaseLayout.astro    # Document shell, meta tags, fonts & lang handling
│   ├── pages/
│   │   ├── index.astro         # Homepage (hero, featured, recent, pathways)
│   │   ├── about.astro         # Bilingual About page & archive overview
│   │   ├── collections.astro   # Curated collections index
│   │   ├── 404.astro           # Custom 404 page
│   │   ├── poems/index.astro   # Poetry archive with full-text search
│   │   ├── writings/index.astro# Reflections & prose archive with filters
│   │   └── read/[slug].astro   # Individual reading page
│   ├── scripts/
│   │   └── writing-filters.ts  # Search, language, type filter & reset logic
│   ├── styles/
│   │   └── global.css          # Design system, typography & responsive styles
│   ├── config.ts               # Site title, tagline, intro, author & URL
│   └── content.config.ts       # Zod schema for the writings collection
├── astro.config.mjs            # Astro static output config
├── package.json                # Project scripts & dependencies
├── tsconfig.json               # TypeScript configuration
└── wrangler.jsonc              # Cloudflare Workers static assets config
```

---

## Installation & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the local dev server (includes drafts for preview)
npm run dev
```

Open **`http://localhost:4321`** in your browser. Changes to Markdown files, templates, or CSS reload automatically.

### Available Commands (from `package.json`)

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Astro's local development server (`draft: true` entries are visible). |
| `npm run check` | Runs `astro check` to validate TypeScript and content frontmatter. |
| `npm run build` | Runs `astro check && astro build`, outputting the static site to `dist/`. |
| `npm run preview` | Serves the built `dist/` folder locally to preview the production site (drafts hidden). |

---

## How to Add a New Writing

Create a UTF-8 `.md` file inside `src/content/writings/` with frontmatter matching `src/content.config.ts`:

```markdown
---
title: "A quiet evening"
description: "An optional short line shown under the title."
type: poem
language: en
pubDate: 2027-01-02
draft: true
featured: false
tags:
  - evening
collection: "Dreams & Quiet Nights"
---

First line of your poem
Second line of your poem

Leave a blank line between stanzas.
```

For Hindi pieces written in **Devanagari**, add `script: deva`. For Hindi written in **Latin letters (Romanized Hindi)**, add `script: latn`.

When you are ready to publish:

1. Change `draft: true` to `draft: false`.
2. Run `npm run build` to verify there are no schema or TypeScript errors.
3. Commit and push your changes to `main`.

---

## Build & Deployment

This project is deployed via **Cloudflare Workers static assets** using [`wrangler.jsonc`](wrangler.jsonc):

- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`
- **Output directory:** `dist/`
- **Not-found handling:** `404-page` (serves `dist/404.html`)

Every push to the `main` branch on GitHub triggers an automatic rebuild and deployment.

---

> **Note:** “Between Lines” is currently a working title. Site title, tagline, author name, and production URL can all be updated in [`src/config.ts`](src/config.ts).
