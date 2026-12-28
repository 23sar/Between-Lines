#!/usr/bin/env node

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { exec } from 'node:child_process';
import { generateSlug, getSafeFilename } from './new-writing.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const writingsDir = path.resolve(projectRoot, 'src', 'content', 'writings');
const uiFile = path.resolve(__dirname, 'dashboard-ui.html');

const PORT = Number(process.env.DASHBOARD_PORT) || 4322;
const HOST = '127.0.0.1';
const VALID_TYPES = new Set(['poem', 'essay', 'reflection', 'story', 'note']);
const VALID_LANGUAGES = new Set(['hi', 'en']);

function getTodayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Strip surrounding single or double quotes from a YAML scalar string.
 */
function unquoteYaml(value) {
  const trimmed = value.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return trimmed.slice(1, -1);
    }
  }
  if (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2) {
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }
  return trimmed;
}

/**
 * Parse YAML frontmatter and Markdown body without external dependencies.
 * Handles the exact schema fields in src/content.config.ts plus preserves unknown lines.
 */
export function parseMarkdownFile(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return {
      data: {
        title: '',
        description: '',
        type: 'poem',
        language: 'hi',
        pubDate: getTodayString(),
        draft: true,
        featured: false,
        excerpt: '',
        tags: [],
        collection: '',
        translationOf: '',
      },
      body: normalized,
      extraFields: {},
    };
  }

  const frontmatterText = match[1];
  const body = match[2].replace(/^\n/, '');
  const lines = frontmatterText.split('\n');

  const data = {
    title: '',
    description: '',
    type: 'poem',
    language: 'hi',
    pubDate: getTodayString(),
    draft: true,
    featured: false,
    excerpt: '',
    tags: [],
    collection: '',
    translationOf: '',
  };
  const extraFields = {};

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      i++;
      continue;
    }

    const kvMatch = line.match(/^([A-Za-z_][A-Za-z0-9_-]*):\s*(.*)$/);
    if (!kvMatch) {
      i++;
      continue;
    }

    const key = kvMatch[1];
    const rawVal = kvMatch[2].trim();

    if (key === 'tags') {
      if (rawVal === '[]') {
        data.tags = [];
      } else if (rawVal.startsWith('[') && rawVal.endsWith(']')) {
        data.tags = rawVal
          .slice(1, -1)
          .split(',')
          .map((t) => unquoteYaml(t))
          .map((t) => t.trim())
          .filter(Boolean);
      } else if (rawVal === '') {
        const list = [];
        while (i + 1 < lines.length && /^\s+-\s+/.test(lines[i + 1])) {
          i++;
          const item = lines[i].replace(/^\s+-\s+/, '');
          const cleaned = unquoteYaml(item).trim();
          if (cleaned) list.push(cleaned);
        }
        data.tags = list;
      } else {
        data.tags = [unquoteYaml(rawVal)].filter(Boolean);
      }
      i++;
      continue;
    }

    const val = unquoteYaml(rawVal);
    if (key === 'title') data.title = val;
    else if (key === 'description') data.description = val;
    else if (key === 'type') data.type = val;
    else if (key === 'language') data.language = val;
    else if (key === 'pubDate') {
      // Keep YYYY-MM-DD format if valid ISO date string
      data.pubDate = /^\d{4}-\d{2}-\d{2}/.test(val) ? val.slice(0, 10) : val;
    } else if (key === 'draft') data.draft = val === 'true';
    else if (key === 'featured') data.featured = val === 'true';
    else if (key === 'excerpt') data.excerpt = val;
    else if (key === 'collection') data.collection = val;
    else if (key === 'translationOf') data.translationOf = val;
    else extraFields[key] = rawVal;

    i++;
  }

  return { data, body, extraFields };
}

/**
 * Serialize validated frontmatter + body to a clean UTF-8 Markdown file.
 */
export function serializeMarkdownFile(data, body, extraFields = {}) {
  const lines = ['---'];
  lines.push(`title: ${JSON.stringify(data.title)}`);

  if (data.description) {
    lines.push(`description: ${JSON.stringify(data.description)}`);
  }

  lines.push(`type: ${data.type}`);
  lines.push(`language: ${data.language}`);
  lines.push(`pubDate: ${data.pubDate}`);
  lines.push(`draft: ${data.draft ? 'true' : 'false'}`);
  lines.push(`featured: ${data.featured ? 'true' : 'false'}`);

  if (data.excerpt) {
    lines.push(`excerpt: ${JSON.stringify(data.excerpt)}`);
  }

  if (data.tags && data.tags.length > 0) {
    lines.push('tags:');
    for (const tag of data.tags) {
      lines.push(`  - ${JSON.stringify(tag)}`);
    }
  } else {
    lines.push('tags: []');
  }

  if (data.collection) {
    lines.push(`collection: ${JSON.stringify(data.collection)}`);
  }

  if (data.translationOf) {
    lines.push(`translationOf: ${JSON.stringify(data.translationOf)}`);
  }

  for (const [k, v] of Object.entries(extraFields)) {
    lines.push(`${k}: ${v}`);
  }

  lines.push('---');
  lines.push('');
  const cleanBody = (body || '').replace(/\r\n/g, '\n');
  lines.push(cleanBody);
  if (!cleanBody.endsWith('\n')) {
    lines.push('');
  }
  return lines.join('\n');
}

/**
 * Ensure filename resolves strictly inside src/content/writings/ and ends in .md.
 */
function resolveSafeWritingPath(filename) {
  if (typeof filename !== 'string' || !filename.trim()) {
    return null;
  }
  const base = path.basename(filename);
  if (base !== filename || !base.toLowerCase().endsWith('.md')) {
    return null;
  }
  const fullPath = path.resolve(writingsDir, base);
  if (path.dirname(fullPath) !== writingsDir) {
    return null;
  }
  return { filename: base, fullPath };
}

/**
 * Validate and normalize payload against src/content.config.ts schema.
 */
function validatePayload(payload) {
  const errors = [];
  const title = typeof payload?.title === 'string' ? payload.title.trim() : '';
  if (!title) errors.push('Title is required.');

  const type = typeof payload?.type === 'string' ? payload.type.trim().toLowerCase() : 'poem';
  if (!VALID_TYPES.has(type)) {
    errors.push('Type must be one of: poem, essay, reflection, story, note.');
  }

  const language = typeof payload?.language === 'string' ? payload.language.trim().toLowerCase() : 'hi';
  if (!VALID_LANGUAGES.has(language)) {
    errors.push('Language must be "hi" (Hindi) or "en" (English).');
  }

  const pubDate =
    typeof payload?.pubDate === 'string' && payload.pubDate.trim()
      ? payload.pubDate.trim()
      : getTodayString();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(pubDate) || Number.isNaN(Date.parse(pubDate))) {
    errors.push('Publication date must be a valid date in YYYY-MM-DD format.');
  }

  const description = typeof payload?.description === 'string' ? payload.description.trim() : '';
  const excerpt = typeof payload?.excerpt === 'string' ? payload.excerpt.trim() : '';
  const collection = typeof payload?.collection === 'string' ? payload.collection.trim() : '';
  const translationOf = typeof payload?.translationOf === 'string' ? payload.translationOf.trim() : '';
  const draft = payload?.draft !== false;
  const featured = Boolean(payload?.featured);

  let tags = [];
  if (Array.isArray(payload?.tags)) {
    tags = payload.tags.map((t) => String(t).trim().replace(/^#/, '')).filter(Boolean);
  } else if (typeof payload?.tags === 'string') {
    tags = payload.tags
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);
  }

  const body = typeof payload?.body === 'string' ? payload.body : '';

  return {
    errors,
    data: {
      title,
      description,
      type,
      language,
      pubDate,
      draft,
      featured,
      excerpt,
      tags,
      collection,
      translationOf,
    },
    body,
  };
}

function listWritings() {
  if (!fs.existsSync(writingsDir)) {
    fs.mkdirSync(writingsDir, { recursive: true });
  }
  const files = fs.readdirSync(writingsDir).filter((f) => f.toLowerCase().endsWith('.md'));
  const items = [];

  for (const filename of files) {
    const fullPath = path.join(writingsDir, filename);
    const stat = fs.statSync(fullPath);
    if (!stat.isFile()) continue;

    const raw = fs.readFileSync(fullPath, 'utf8');
    const { data, body } = parseMarkdownFile(raw);
    const slug = filename.replace(/\.md$/i, '');
    const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;

    items.push({
      filename,
      slug,
      ...data,
      wordCount,
      updatedAt: stat.mtime.toISOString(),
    });
  }

  items.sort((a, b) => {
    const dateDiff = String(b.pubDate).localeCompare(String(a.pubDate));
    if (dateDiff !== 0) return dateDiff;
    return String(b.updatedAt).localeCompare(String(a.updatedAt));
  });

  return items;
}

function sendJson(res, statusCode, data) {
  const payload = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(payload);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    const MAX_BYTES = 5 * 1024 * 1024; // 5 MB limit for safety

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BYTES) {
        reject(new Error('Request payload too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('Invalid JSON payload.'));
      }
    });
    req.on('error', reject);
  });
}

function createServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);
    const pathname = url.pathname;
    const method = req.method || 'GET';

    // Only allow same-origin local requests
    const origin = req.headers.origin;
    if (origin && !/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(origin)) {
      sendJson(res, 403, { error: 'Forbidden origin.' });
      return;
    }

    try {
      // Serve dashboard UI
      if (method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
        const html = fs.readFileSync(uiFile, 'utf8');
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        res.end(html);
        return;
      }

      // List all writings
      if (method === 'GET' && pathname === '/api/writings') {
        sendJson(res, 200, { writings: listWritings() });
        return;
      }

      // Create new writing
      if (method === 'POST' && pathname === '/api/writings') {
        const payload = await readJsonBody(req);
        const { errors, data, body } = validatePayload(payload);
        if (errors.length > 0) {
          sendJson(res, 400, { error: errors.join(' ') });
          return;
        }

        if (!fs.existsSync(writingsDir)) {
          fs.mkdirSync(writingsDir, { recursive: true });
        }

        const baseSlug = generateSlug(data.title, data.type, data.pubDate);
        const { filename, fullPath } = getSafeFilename(writingsDir, baseSlug);
        const content = serializeMarkdownFile(data, body);
        fs.writeFileSync(fullPath, content, 'utf8');

        sendJson(res, 201, {
          filename,
          slug: filename.replace(/\.md$/i, ''),
          ...data,
          body,
        });
        return;
      }

      // Item-level routes: /api/writings/:filename
      const itemMatch = pathname.match(/^\/api\/writings\/([^/]+)$/);
      if (itemMatch) {
        const decodedName = decodeURIComponent(itemMatch[1]);
        const target = resolveSafeWritingPath(decodedName);
        if (!target) {
          sendJson(res, 400, { error: 'Invalid filename.' });
          return;
        }

        if (!fs.existsSync(target.fullPath)) {
          sendJson(res, 404, { error: 'Writing not found.' });
          return;
        }

        // Read single writing
        if (method === 'GET') {
          const raw = fs.readFileSync(target.fullPath, 'utf8');
          const { data, body } = parseMarkdownFile(raw);
          sendJson(res, 200, {
            filename: target.filename,
            slug: target.filename.replace(/\.md$/i, ''),
            ...data,
            body,
          });
          return;
        }

        // Update existing writing (save draft / publish / unpublish / edit)
        if (method === 'PUT') {
          const existingRaw = fs.readFileSync(target.fullPath, 'utf8');
          const existing = parseMarkdownFile(existingRaw);
          const payload = await readJsonBody(req);

          const { errors, data, body } = validatePayload({
            ...existing.data,
            ...payload,
            body: payload.body !== undefined ? payload.body : existing.body,
          });
          if (errors.length > 0) {
            sendJson(res, 400, { error: errors.join(' ') });
            return;
          }

          const content = serializeMarkdownFile(data, body, existing.extraFields);
          fs.writeFileSync(target.fullPath, content, 'utf8');

          sendJson(res, 200, {
            filename: target.filename,
            slug: target.filename.replace(/\.md$/i, ''),
            ...data,
            body,
          });
          return;
        }

        // Delete writing
        if (method === 'DELETE') {
          fs.unlinkSync(target.fullPath);
          sendJson(res, 200, { deleted: target.filename });
          return;
        }
      }

      // Quick status toggle: PATCH /api/writings/:filename/status
      const statusMatch = pathname.match(/^\/api\/writings\/([^/]+)\/status$/);
      if (method === 'PATCH' && statusMatch) {
        const decodedName = decodeURIComponent(statusMatch[1]);
        const target = resolveSafeWritingPath(decodedName);
        if (!target) {
          sendJson(res, 400, { error: 'Invalid filename.' });
          return;
        }
        if (!fs.existsSync(target.fullPath)) {
          sendJson(res, 404, { error: 'Writing not found.' });
          return;
        }

        const payload = await readJsonBody(req);
        const existingRaw = fs.readFileSync(target.fullPath, 'utf8');
        const existing = parseMarkdownFile(existingRaw);
        existing.data.draft = Boolean(payload?.draft);

        const content = serializeMarkdownFile(existing.data, existing.body, existing.extraFields);
        fs.writeFileSync(target.fullPath, content, 'utf8');

        sendJson(res, 200, {
          filename: target.filename,
          slug: target.filename.replace(/\.md$/i, ''),
          draft: existing.data.draft,
        });
        return;
      }

      sendJson(res, 404, { error: 'Not found.' });
    } catch (err) {
      console.error('Dashboard error:', err);
      sendJson(res, 500, { error: err?.message || 'Internal server error.' });
    }
  });
}

function openBrowser(url) {
  const command =
    process.platform === 'win32'
      ? `start "" "${url}"`
      : process.platform === 'darwin'
        ? `open "${url}"`
        : `xdg-open "${url}"`;
  exec(command, () => {
    // Ignore errors if headless or no default browser is configured
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const server = createServer();
  server.listen(PORT, HOST, () => {
    const url = `http://${HOST}:${PORT}`;
    console.log('\n========================================');
    console.log('   Between Lines — Local Writing Desk   ');
    console.log('========================================');
    console.log(`  Dashboard:  ${url}`);
    console.log(`  Writings:   src/content/writings/`);
    console.log('  Mode:       Local-only (never deployed)');
    console.log('----------------------------------------');
    console.log('  Press Ctrl+C to stop the dashboard.\n');

    if (!process.argv.includes('--no-open')) {
      openBrowser(url);
    }
  });
}
