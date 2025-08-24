#!/usr/bin/env node
/**
 * Preside Dev Guides -> Markdown scraper
 * - 3s delay before each request (global throttle)
 * - Crawls only docs.preside.org paths under /devguides
 * - Saves each page to ./out/<page-title>.md
 *
 * Usage:
 *   node scrape-devguides.js [startUrl] [outDir]
 * Example:
 *   node scrape-devguides.js https://docs.preside.org/devguides.html out
 */

const axios = require('axios').default;
const cheerio = require('cheerio');
const TurndownService = require('turndown');
const path = require('path');
const fs = require('fs/promises');
const sanitize = require('sanitize-filename');

const START_URL = process.argv[2] || 'https://docs.preside.org/devguides.html';
const OUT_DIR   = process.argv[3] || 'out';
const ORIGIN    = new URL(START_URL).origin;
const SCOPE_PFX = '/'; // keep everything on site, but we’ll filter to devguides below

// Limit scope strictly to Dev Guides pages
function isInScopeDevGuides(u) {
  try {
    const url = new URL(u, ORIGIN);
    // allow the main index and any subpage under /devguides
    return url.origin === ORIGIN && (url.pathname === '/devguides.html' || url.pathname.startsWith('/devguides/'));
  } catch {
    return false;
  }
}

// Normalize URL: drop hash, drop trailing slash on folders, keep .html
function normalizeUrl(u, base = ORIGIN) {
  const url = new URL(u, base);
  url.hash = '';
  // unify directory-style pages (keep .html as-is)
  if (url.pathname.endsWith('/') && url.pathname !== '/') {
    url.pathname = url.pathname.slice(0, -1);
  }
  return url.toString();
}

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
});

// Global visited set
const visited = new Set();

// Sleep helper (3s throttle)
const sleep = (ms) => new Promise(res => setTimeout(res, ms));
const THROTTLE_MS = 3000;

// Fetch HTML with retries
async function fetchHtml(url, retries = 3) {
  await sleep(THROTTLE_MS);
  try {
    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'PresideDocsScraper/1.0 (+for-personal-archival)',
        'Accept': 'text/html,application/xhtml+xml',
      },
      timeout: 30000,
      validateStatus: s => s >= 200 && s < 400,
    });
    return data;
  } catch (err) {
    if (retries > 0) {
      console.warn(`[retry] ${url} (${retries} left): ${err.message}`);
      return fetchHtml(url, retries - 1);
    }
    console.error(`[error] ${url}: ${err.message}`);
    return null;
  }
}

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function saveMarkdown(outDir, title, sourceUrl, markdown) {
  const safe = sanitize(title || 'untitled').trim() || 'untitled';
  const filename = `${safe}.md`;
  const full = path.join(outDir, filename);

  const header = [
    `# ${title || 'Untitled'}`,
    '',
    `> Source: ${sourceUrl}`,
    '',
  ].join('\n');

  const content = `${header}${markdown.startsWith('\n') ? '' : '\n'}${markdown}\n`;
  await fs.writeFile(full, content, 'utf8');
  console.log(`[saved] ${full}`);
}

function extractTitle($, fallbackUrl) {
  // Prefer page H1; fallback to <title>
  const h1 = $('h1').first().text().trim();
  if (h1) return h1;
  const t = $('title').first().text().trim();
  if (t) return t.replace(/\s*\|\s*.*$/, ''); // strip site suffix if present
  return fallbackUrl;
}

function collectLinks($, baseUrl) {
  const links = new Set();
  $('a[href]').each((_, a) => {
    const href = $(a).attr('href');
    if (!href) return;
    // Skip mailto, javascript, fragments
    if (/^(mailto:|javascript:|#)/i.test(href)) return;
    const abs = normalizeUrl(href, baseUrl);
    if (isInScopeDevGuides(abs)) {
      links.add(abs);
    }
  });
  return Array.from(links);
}

async function htmlMainContentToMarkdown(html) {
  const $ = cheerio.load(html);

  // Try to target the main content area if present (common docs patterns)
  // fall back to body if not found.
  let $main =
    $('main').first().length ? $('main').first() :
    $('article').first().length ? $('article').first() :
    $('#content').first().length ? $('#content').first() :
    $('body');

  // Remove nav/menus/footers/search boxes if they appear inside main
  $main.find('nav, header, footer, .sidebar, .menu, .breadcrumbs, .search, .toc').remove();

  // Convert to markdown
  const markdown = turndown.turndown($main.html() || '');
  return markdown.trim();
}

async function crawl(startUrl, outDir) {
  await ensureDir(outDir);

  const queue = [];
  const start = normalizeUrl(startUrl);
  queue.push(start);

  while (queue.length) {
    const url = queue.shift();
    if (visited.has(url)) continue;
    visited.add(url);

    console.log(`[fetch] ${url}`);
    const html = await fetchHtml(url);
    if (!html) continue;

    const $ = cheerio.load(html);
    const title = extractTitle($, url);
    const md = await htmlMainContentToMarkdown(html);
    await saveMarkdown(outDir, title, url, md);

    // Discover more links
    const links = collectLinks($, url);
    for (const l of links) {
      if (!visited.has(l)) queue.push(l);
    }
  }

  console.log(`\n[done] Visited ${visited.size} page(s). Saved to "${outDir}".`);
}

// Kick off
crawl(START_URL, OUT_DIR).catch(err => {
  console.error(err);
  process.exit(1);
});
