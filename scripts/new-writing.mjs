#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const writingsDir = path.resolve(projectRoot, 'src', 'content', 'writings');

// Map of valid content types
const TYPE_MAP = {
  '1': 'poem',
  'poem': 'poem',
  'कविता': 'poem',
  '2': 'essay',
  'essay': 'essay',
  'निबंध': 'essay',
  '3': 'reflection',
  'reflection': 'reflection',
  'विचार': 'reflection',
  '4': 'story',
  'story': 'story',
  'कहानी': 'story',
  '5': 'note',
  'note': 'note',
  'टिप्पणी': 'note',
};

// Map of valid languages
const LANG_MAP = {
  '1': 'hi',
  'hi': 'hi',
  'hindi': 'hi',
  'हिन्दी': 'hi',
  'हिंदी': 'hi',
  '2': 'en',
  'en': 'en',
  'english': 'en',
  'अंग्रेजी': 'en',
};

/**
 * Generate a URL-friendly, safe slug supporting both Latin and Unicode/Devanagari scripts.
 */
export function generateSlug(title, type = 'writing', date = '') {
  let slug = (title || '')
    .trim()
    .toLowerCase()
    // Match letters (\p{L}), marks/matras (\p{M}), and numbers (\p{N})
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');

  if (!slug) {
    slug = date ? `${type}-${date}` : `${type}-${Date.now()}`;
  }
  return slug;
}

/**
 * Get a safe filename that will never overwrite an existing file.
 */
export function getSafeFilename(targetDir, baseSlug) {
  let filename = `${baseSlug}.md`;
  let fullPath = path.join(targetDir, filename);

  if (!fs.existsSync(fullPath)) {
    return { filename, fullPath, collision: false };
  }

  let counter = 1;
  while (fs.existsSync(fullPath)) {
    filename = `${baseSlug}-${counter}.md`;
    fullPath = path.join(targetDir, filename);
    counter++;
  }

  return { filename, fullPath, collision: true };
}

/**
 * Parse CLI flags (e.g. --title "...", --type poem)
 */
function parseArgs(args) {
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const nextArg = args[i + 1];
      if (nextArg && !nextArg.startsWith('--')) {
        flags[key] = nextArg;
        i++;
      } else {
        flags[key] = true;
      }
    }
  }
  return flags;
}

/**
 * Format today's date as YYYY-MM-DD
 */
function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Build markdown content with frontmatter and starter template.
 */
export function buildMarkdownContent({
  title,
  type,
  language,
  description = '',
  tags = [],
  pubDate,
  featured = false,
}) {
  const lines = ['---'];
  lines.push(`title: ${JSON.stringify(title)}`);

  if (description) {
    lines.push(`description: ${JSON.stringify(description)}`);
  }

  lines.push(`type: ${type}`);
  lines.push(`language: ${language}`);
  lines.push(`pubDate: ${pubDate}`);
  lines.push(`draft: true`);
  lines.push(`featured: ${featured ? 'true' : 'false'}`);

  if (tags.length > 0) {
    lines.push('tags:');
    for (const tag of tags) {
      lines.push(`  - ${tag}`);
    }
  } else {
    lines.push('tags: []');
  }

  lines.push('---');
  lines.push('');

  // Add starter writing area based on type and language
  if (type === 'poem') {
    if (language === 'hi') {
      lines.push('<!-- ======================================================== -->');
      lines.push('<!-- अपनी कविता यहाँ नीचे लिखें:                               -->');
      lines.push('<!-- • प्रत्येक पंक्ति के बाद Enter दबाएँ।                        -->');
      lines.push('<!-- • नए stanza (छंद) के लिए एक खाली पंक्ति छोड़ें।             -->');
      lines.push('<!-- • प्रकाशित करने के लिए ऊपर frontmatter में draft: false करें। -->');
      lines.push('<!-- ======================================================== -->');
      lines.push('');
      lines.push('यहाँ अपनी कविता की पहली पंक्ति लिखें');
      lines.push('यहाँ दूसरी पंक्ति लिखें');
      lines.push('');
      lines.push('यहाँ नए stanza की पंक्ति लिखें');
    } else {
      lines.push('<!-- ======================================================== -->');
      lines.push('<!-- Write your poem below:                                   -->');
      lines.push('<!-- • Press Enter after each line.                           -->');
      lines.push('<!-- • Leave a blank line between stanzas.                     -->');
      lines.push('<!-- • When ready to publish, change draft: false above.       -->');
      lines.push('<!-- ======================================================== -->');
      lines.push('');
      lines.push('Write your first line here');
      lines.push('Write your second line here');
      lines.push('');
      lines.push('Write the next stanza here');
    }
  } else {
    if (language === 'hi') {
      lines.push('<!-- ======================================================== -->');
      lines.push('<!-- अपना आलेख / विचार यहाँ नीचे लिखें:                        -->');
      lines.push('<!-- • सामान्य पैराग्राफ़ के लिए दो बार Enter दबाएँ।             -->');
      lines.push('<!-- • प्रकाशित करने के लिए ऊपर frontmatter में draft: false करें। -->');
      lines.push('<!-- ======================================================== -->');
      lines.push('');
      lines.push('यहाँ से अपना लेखन शुरू करें...');
    } else {
      lines.push('<!-- ======================================================== -->');
      lines.push('<!-- Write your piece below:                                  -->');
      lines.push('<!-- • Leave a blank line between paragraphs.                 -->');
      lines.push('<!-- • Headings (##), blockquotes (>), and lists (* ) work.   -->');
      lines.push('<!-- • When ready to publish, change draft: false above.       -->');
      lines.push('<!-- ======================================================== -->');
      lines.push('');
      lines.push('Start your writing here...');
    }
  }

  lines.push('');
  return lines.join('\n');
}

async function main() {
  if (!fs.existsSync(writingsDir)) {
    fs.mkdirSync(writingsDir, { recursive: true });
  }

  const cliArgs = parseArgs(process.argv.slice(2));
  const isInteractive = !cliArgs.title || !cliArgs['non-interactive'];

  let title = cliArgs.title || '';
  let type = cliArgs.type ? TYPE_MAP[cliArgs.type.toLowerCase()] : null;
  let language = cliArgs.language ? LANG_MAP[cliArgs.language.toLowerCase()] : null;
  let description = cliArgs.description || '';
  let tags = cliArgs.tags
    ? cliArgs.tags.split(',').map((t) => t.trim().replace(/^#/, '')).filter(Boolean)
    : [];
  let pubDate = cliArgs.date || getTodayString();
  let featured = cliArgs.featured === true || cliArgs.featured === 'yes' || cliArgs.featured === 'true';

  if (isInteractive) {
    const rl = readline.createInterface({ input, output });

    console.log('\n========================================');
    console.log('   Between Lines — New Writing Creator   ');
    console.log('========================================\n');

    try {
      // 1. Title
      while (!title.trim()) {
        const answer = await rl.question('1. Title of the writing:\n> ');
        if (answer.trim()) {
          title = answer.trim();
        } else {
          console.log('   ⚠ Title cannot be empty. Please enter a title.\n');
        }
      }

      // 2. Type
      console.log('\n2. Type:');
      console.log('   1) Poem');
      console.log('   2) Essay');
      console.log('   3) Reflection');
      console.log('   4) Story');
      console.log('   5) Note');
      while (!type) {
        const answer = await rl.question('Choose type [1-5] (default: 1): ');
        const cleaned = answer.trim().toLowerCase();
        if (!cleaned) {
          type = 'poem';
          break;
        }
        if (TYPE_MAP[cleaned]) {
          type = TYPE_MAP[cleaned];
        } else {
          console.log('   ⚠ Please enter a number between 1 and 5, or a valid type name.');
        }
      }

      // 3. Language
      console.log('\n3. Language:');
      console.log('   1) Hindi (हिन्दी)');
      console.log('   2) English');
      while (!language) {
        const answer = await rl.question('Choose language [1-2] (default: 1): ');
        const cleaned = answer.trim().toLowerCase();
        if (!cleaned) {
          language = 'hi';
          break;
        }
        if (LANG_MAP[cleaned]) {
          language = LANG_MAP[cleaned];
        } else {
          console.log('   ⚠ Please enter 1 for Hindi or 2 for English.');
        }
      }

      // 4. Description
      console.log('\n4. Short description (optional):');
      const descAnswer = await rl.question('> ');
      description = descAnswer.trim();

      // 5. Tags
      console.log('\n5. Tags (optional, comma-separated e.g. "rain, solitude"):');
      const tagsAnswer = await rl.question('> ');
      tags = tagsAnswer
        .split(',')
        .map((t) => t.trim().replace(/^#/, ''))
        .filter(Boolean);

      // 6. Publication Date
      const today = getTodayString();
      console.log(`\n6. Publication date [YYYY-MM-DD] (default: ${today}):`);
      while (true) {
        const dateAnswer = await rl.question(`> `);
        const trimmed = dateAnswer.trim();
        if (!trimmed) {
          pubDate = today;
          break;
        }
        if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed) && !isNaN(Date.parse(trimmed))) {
          pubDate = trimmed;
          break;
        } else {
          console.log('   ⚠ Please enter a valid date in YYYY-MM-DD format (or press Enter for today).');
        }
      }

      // 7. Featured
      console.log('\n7. Mark as featured on homepage?');
      const featAnswer = await rl.question('[y/N] (default: No): ');
      const featCleaned = featAnswer.trim().toLowerCase();
      featured = featCleaned === 'y' || featCleaned === 'yes' || featCleaned === 'true';

    } finally {
      rl.close();
    }
  } else {
    // Non-interactive fallback defaults
    if (!type) type = 'poem';
    if (!language) language = 'hi';
    if (!pubDate) pubDate = getTodayString();
  }

  // Generate slug and ensure safe filename
  const baseSlug = generateSlug(title, type, pubDate);
  const { filename, fullPath, collision } = getSafeFilename(writingsDir, baseSlug);

  // Generate file content
  const content = buildMarkdownContent({
    title,
    type,
    language,
    description,
    tags,
    pubDate,
    featured,
  });

  fs.writeFileSync(fullPath, content, 'utf8');

  console.log('\n----------------------------------------');
  console.log('✓ New writing file created successfully!');
  console.log('----------------------------------------');
  console.log(`  File:        src/content/writings/${filename}`);
  if (collision) {
    console.log(`  Notice:      A file with the original name existed; saved with a numeric suffix to prevent overwriting.`);
  }
  console.log(`  Title:       ${title}`);
  console.log(`  Type:        ${type}`);
  console.log(`  Language:    ${language === 'hi' ? 'Hindi (हिन्दी)' : 'English'}`);
  console.log(`  Status:      Draft (draft: true)`);
  console.log(`  Date:        ${pubDate}`);
  console.log(`  Featured:    ${featured ? 'Yes' : 'No'}`);
  console.log('----------------------------------------\n');
  console.log('Next steps:');
  console.log(`  1. Open "src/content/writings/${filename}" and write your piece.`);
  console.log('  2. Run "npm run dev" to preview it in your browser (drafts are visible locally).');
  console.log('  3. When you are ready to publish, change "draft: true" to "draft: false" in the file header.\n');
}

// Only run main if executed directly
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((err) => {
    console.error('Error creating writing:', err);
    process.exit(1);
  });
}

