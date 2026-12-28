# Between Lines — starter literary website

A bilingual personal literary archive starter built with Astro, Markdown content collections, and plain CSS.

> **Working title only:** “Between Lines” is a temporary project name. The title, author credit, tagline, and website URL can be changed in `src/config.ts`.

## Requirements

- Node.js 22.23.4 or newer (Astro 7.4.4 requirement as of October 30, 2026)
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL shown by Astro (usually `http://localhost:4321`).

## Build and preview

```bash
npm run build
npm run preview
```

The build is static and outputs the site to `dist/`.

## Add a poem or writing

The easiest way to write, edit, and publish locally is the **Writing Desk dashboard**:

```bash
npm run dashboard
```

This opens a local-only browser dashboard (`http://127.0.0.1:4322`) where you can create new pieces, edit Hindi/English poems and essays, **Save Draft**, **Publish**, **Revert to Draft**, and **Delete** files directly inside `src/content/writings/`. It never runs in production and is excluded from `dist/`.

Prefer the terminal? Use the interactive CLI:

```bash
npm run new-writing
```

This command asks for the title, type, language, description, and tags, creates a draft Markdown file inside `src/content/writings/`, and formats the frontmatter automatically.

For a full beginner-friendly walkthrough on poetry formatting, stanzas, drafts, and publishing in Hindi and English, see [WRITING_GUIDE.md](./WRITING_GUIDE.md).

### Manual creation

Alternatively, you can manually create a Markdown file inside `src/content/writings/`:

Example:

```md
---
title: "A title for the piece"
description: "A short description (optional)."
type: poem
language: en
pubDate: 2026-10-30
draft: true
featured: false
excerpt: "An optional short preview."
tags:
  - memory
  - rain
collection: "Optional collection name"
translationOf: "Optional related piece ID"
---

Write your poem one line per source line. The poem page preserves those line breaks automatically. Leave one blank line between stanzas.
```

### Supported metadata

- `type`: `poem`, `essay`, `reflection`, `story`, or `note`
- `language`: `en` or `hi`
- `pubDate`: publication date in `YYYY-MM-DD` format
- `draft`: `true` hides it from production; local development shows drafts for preview
- `featured`: marks a piece for the homepage feature area
- `tags`: optional topics
- `collection`: optional collection/series name
- `translationOf`: optional ID of a related translation/original

### Hindi writing

Use UTF-8 Markdown files. The reading page uses a Devanagari font stack and preserves each source line automatically for poems. Write one poetic line per line in the Markdown file, and leave a blank line between stanzas. For essays and reflections, leave a blank line between paragraphs. Test your own writing on desktop and mobile before publishing.

## Project structure

```text
src/
  components/       Shared header, footer, writing card
  content/writings/ Your Markdown pieces
  layouts/          Shared page layout and document metadata
  pages/            Home, archives, collections, about, individual reading pages
  scripts/          Small archive filtering behaviour
  styles/           Global design system
  config.ts         Site title, tagline, intro, author, URL
  content.config.ts Content metadata schema
```

## Important publishing notes

- The two `starter-*.md` files are examples, not the author's original writing. Replace or delete them before launch.
- Drafts appear during local development so the layouts can be tested. Drafts are excluded from production builds.
- Do not store private journal entries in the public content folder. This is a publishing site, not a private diary application.
- Keep the source repository private if you want the unpublished drafts in Git to remain private.

## Deploy to Cloudflare Pages

1. Push this project to a GitHub repository.
2. In Cloudflare, create a Pages project and connect the repository.
3. Set the build command to `npm run build` and the output directory to `dist`.
4. Deploy. Future pushes to the production branch trigger new builds.

A custom domain can be connected later. The site does not need a database or backend server in this first release.
