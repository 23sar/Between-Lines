# Between Lines — Writing & Publishing Guide

Welcome to your personal writing space. This guide is written for you as a writer and poet. You do not need to understand Astro, TypeScript, or web frameworks to publish your work here.

---

## The 3-Step Publishing Flow

```
1. Run "npm run dashboard"     ──▶   Open your local browser Writing Desk (or use "npm run new-writing")
2. Write & Save Draft          ──▶   Format poems or essays with simple line breaks
3. Click "Publish"             ──▶   Sets "draft: false" so it goes live on the next build/deploy
```

### Quick Option: Local Writing Dashboard (Recommended)

Run this command in your terminal:

```bash
npm run dashboard
```

Your browser opens at `http://127.0.0.1:4322`. From there you can:
- Click **+ New Writing** to create a draft in Hindi or English.
- Select any existing piece from the left sidebar to edit it.
- Click **Save Draft** (or press `Ctrl+S` / `Cmd+S`) to save privately (`draft: true`).
- Click **Publish** to mark it live (`draft: false`) — or **Revert to Draft** to hide it again.
- Click **Delete** to remove a file permanently (asks for confirmation first).
- Filter your list by **All / Drafts / Published** or **Hindi / English**.

> This dashboard runs **only on your computer** and is never included in the deployed website. When you're ready to update the live site, push your changes to GitHub (or run `npm run build`).

---

## 1. Creating a New Piece (Terminal Method)

Open your terminal in the project folder and run:

```bash
npm run new-writing
```

The tool will guide you through 7 simple questions:

1. **Title of the writing:**  
   Enter the title in Hindi or English (for example: `चांदनी रात` or `The Long Quiet`).
2. **Type:**  
   Choose `1` for **Poem**, `2` for **Essay**, `3` for **Reflection**, `4` for **Story**, or `5` for **Note**. (Default is `1` for Poem).
3. **Language:**  
   Choose `1` for **Hindi (हिन्दी)** or `2` for **English**.
4. **Short description (optional):**  
   A one-sentence summary shown on cards and under the title. Press Enter to skip.
5. **Tags (optional):**  
   Comma-separated words, for example: `रात, चांदनी, यादें` or `solitude, memory, rain`. Press Enter to skip.
6. **Publication date:**  
   Defaults to today's date in `YYYY-MM-DD` format. Press Enter to accept today's date.
7. **Featured on homepage:**  
   Type `y` if you want this piece spotlighted on the home page hero section, or press Enter for `No`.

### What happens automatically:
- A new file is created inside `src/content/writings/`.
- It gets a clean, matching filename (e.g. `चांदनी-रात.md` or `the-long-quiet.md`).
- It is set to **`draft: true`** by default so it stays completely private.
- If a file with that name already exists, a number is added (e.g. `चांदनी-रात-1.md`) so **no existing piece is ever overwritten**.

---

## 2. Formatting Your Writing

All your writings live in one central folder:
```
src/content/writings/
```

Open your newly created file in your editor (e.g., VS Code). At the top, you will see the header between two `---` lines (frontmatter). Scroll below the header to start writing.

---

### A. Formatting Poetry (कविताएँ)

When you select `type: poem`, the website automatically formats your reading page specifically for poetry:

1. **Line breaks:**  
   Simply press **Enter** at the end of each line. Each line in your file displays as a separate line on the site.
2. **Stanzas (छंद):**  
   Leave **one blank line** between stanzas. The site renders a clean editorial gap between them.
3. **Punctuation & Pauses:**  
   Write commas, dashes (`—`), or ellipses (`...`) as you wish.

#### Hindi Poem Example (`type: poem`, `language: hi`):

```markdown
---
title: "पहला पन्ना"
description: "रात के सन्नाटे पर एक कविता।"
type: poem
language: hi
pubDate: 2026-10-31
draft: true
featured: false
tags:
  - कविता
  - रात
---

यहाँ मेरी पहली पंक्ति आएगी,
यहाँ दूसरी पंक्ति का ठहराव है।
रात धीरे-धीरे कमरे में उतरती है,
और शब्द अपना रास्ता तलाशते हैं।

यह दूसरा stanza है,
जहाँ ख़ामोशी बात करने लगती है।
हर लफ़्ज़ अपनी जगह ले लेता है,
जैसे पन्ने पर गिरा हुआ एक कतरा।
```

#### English Poem Example (`type: poem`, `language: en`):

```markdown
---
title: "The Architecture of Night"
description: "A short poem on memory and rain."
type: poem
language: en
pubDate: 2026-10-31
draft: true
featured: false
tags:
  - poem
  - night
---

The light thins out along the sill,
a quiet settling through the room.
Every thought left standing still
in the slow, deliberate gloom.

We keep the hours no one names,
the words that wait between the lines.
```

---

### B. Formatting Essays, Reflections & Stories (गद्य, निबंध, विचार)

When you select `essay`, `reflection`, `story`, or `note`, the website formats the text with elegant editorial typography, comfortable reading margins, and serif paragraph styling:

1. **Paragraphs:**  
   Leave **one blank line** between paragraphs (press Enter twice).
2. **Headings:**  
   Use `## Section Heading` or `### Subheading` if you want sections.
3. **Quotations / Epigraphs:**  
   Start a line with `> ` for blockquotes:
   ```markdown
   > "Some things are written. Others find their way onto a page."
   ```
4. **Lists:**  
   Use `- ` or `* ` for bullet points, or `1. `, `2. ` for numbered lists.

#### Hindi Essay / Reflection Example (`type: reflection`, `language: hi`):

```markdown
---
title: "ठहराव का अर्थ"
description: "तेज़ दौड़ती दुनिया में कुछ पल रुकने का विचार।"
type: reflection
language: hi
pubDate: 2026-10-31
draft: true
featured: false
tags:
  - विचार
  - जीवन
---

हम अक्सर मंज़िल की जल्दी में उस रास्ते को भूल जाते हैं जिस पर हमारे क़दम चल रहे हैं। ठहराव कोई रुकावट नहीं है, बल्कि वह विराम है जहाँ साँस ली जाती है।

जब आप कुछ देर के लिए रुकते हैं, तो दुनिया की आवाज़ें धीमी हो जाती हैं और अपने भीतर की बात सुनाई देने लगती है। 

> "लेखन केवल कहने का माध्यम नहीं, बल्कि खुद को सुनने का तरीक़ा भी है।"

हर दिन कुछ मिनट खुद के साथ बैठना कोई विलासिता नहीं, ज़रूरत है।
```

#### English Essay Example (`type: essay`, `language: en`):

```markdown
---
title: "The Discipline of Looking"
description: "An essay on paying attention to unremarkable days."
type: essay
language: en
pubDate: 2026-10-31
draft: true
featured: false
tags:
  - essay
  - observation
---

Most of life does not announce itself with ceremony. It arrives in the morning tea left lukewarm on the counter, in the dust motes caught in four o'clock sunlight, in the sentences we draft in our heads but never utter aloud.

To write is simply to refuse to let these moments pass unrecorded. It is an act of quiet resistance against forgetting.

## The Ordinary Hour

When we slow our pace down to match the speed of our breath, the page becomes a mirror rather than an exhibition.
```

---

## 3. Saving and Previewing a Draft

- Every new piece is created with:
  ```yaml
  draft: true
  ```
- **Drafts are strictly private.** When you build the production website, drafts are completely omitted and will never be published to the internet.
- To preview your draft in your web browser:
  1. In the terminal, start the local preview server:
     ```bash
     npm run dev
     ```
  2. Open the URL shown in your browser (usually `http://localhost:4321`).
  3. You will see your draft in the Poems or Writings archive, and you can click into it to read it.
  4. Notice the helpful preview banner at the top of the reading page:
     *`Preview only · This piece is marked as a draft and is hidden from the production build.`*

---

## 4. Publishing a Piece

When you are satisfied with your piece and ready to make it public:

1. Open the file in `src/content/writings/`.
2. In the header at the top, change:
   ```yaml
   draft: true
   ```
   to:
   ```yaml
   draft: false
   ```
3. Save the file (`Ctrl + S` or `Cmd + S`).
4. Build the site to verify everything compiles cleanly:
   ```bash
   npm run build
   ```

Your piece is now published! It will appear in the public archives (`/poems/` or `/writings/`) and have its own dedicated reading URL (e.g. `/read/चांदनी-रात/`).

---

## 5. Editing or Removing an Existing Piece

### To edit an existing piece:
- Find the file in `src/content/writings/`.
- Edit any line of text, stanza, or description.
- Save the file. If `npm run dev` is running, your browser updates automatically.

### To temporarily unpublish a piece:
- Change `draft: false` back to `draft: true`.
- Save the file. It immediately vanishes from the public build.

### To remove a piece permanently:
- Delete its `.md` file from `src/content/writings/`.

---

## 6. Optional Features

### Featuring a piece on the Homepage
If you want a piece to appear in the prominent **"A PLACE TO BEGIN / FEATURED"** box on the home page:
- In the file header, set:
  ```yaml
  featured: true
  ```

### Grouping pieces into a Collection (Series)
If you are writing a series of poems or reflections that belong together:
- Add a shared `collection` name in the header of each piece:
  ```yaml
  collection: "रात के साए"
  ```
- Any pieces sharing the same collection name will automatically appear grouped together on the `/collections/` page.

---

## 7. Quick Troubleshooting

| What happened? | How to fix |
| :--- | :--- |
| **`npm run build` shows an error** | Run `npm run check` in your terminal. It will tell you the exact line in your frontmatter that has a typo (such as an invalid date or missing quote). |
| **My piece is not showing on the live site** | Check the top of your markdown file. If it has `draft: true`, change it to `draft: false`. |
| **Hindi text isn't breaking lines properly** | Make sure `type: poem` is set in the frontmatter if it is a poem. Poems automatically preserve single line breaks. |
| **I want to change the URL slug** | Rename the `.md` file in `src/content/writings/` (e.g. rename `old-title.md` to `new-title.md`). |

