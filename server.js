// Field Theory Study Hub — zero-dependency Node.js server.
// Serves the dashboard, a viewer per page, the original HTML pages untouched,
// and a small JSON API (page list + full-text search).

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3030;
const HOST = process.env.HOST || '127.0.0.1';
const ROOT = __dirname;
const PAGES_DIR = path.join(ROOT, 'pages');
const PUBLIC_DIR = path.join(ROOT, 'public');
const CATALOG_FILE = path.join(ROOT, 'catalog.json');

// The chat bot needs the Claude SDK (npm install); without it the rest of the hub still works.
const chat = require('./chat/chat-server');
chat.BOOK_FILES = require('./chat/knowledge').BOOK_FILES;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

// ---------------------------------------------------------------- text utils

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–',
  middot: '·', deg: '°', times: '×', minus: '−', plusmn: '±', asymp: '≈', ne: '≠',
  le: '≤', ge: '≥', infin: '∞', rarr: '→', larr: '←', harr: '↔', uarr: '↑', darr: '↓',
  hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', thinsp: ' ', ensp: ' ',
  emsp: ' ', sup2: '²', sup3: '³', frac12: '½', para: '¶', sect: '§', bull: '•',
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', zeta: 'ζ', eta: 'η',
  theta: 'θ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', omicron: 'ο',
  pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'φ', chi: 'χ', psi: 'ψ',
  omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Pi: 'Π', Sigma: 'Σ',
  Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω', radic: '√', int: '∫', sum: '∑', part: '∂', nabla: '∇',
  prop: '∝', otimes: '⊗', odot: '⊙', perp: '⊥', ang: '∠', micro: 'µ', ohm: 'Ω',
};

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => safeCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => safeCodePoint(parseInt(d, 10)))
    .replace(/&([a-z0-9]+);/gi, (m, n) => (n in NAMED_ENTITIES ? NAMED_ENTITIES[n] : m));
}

function safeCodePoint(n) {
  try { return String.fromCodePoint(n); } catch { return ''; }
}

function stripTags(html) {
  return html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ');
}

// Plain searchable text of a page: visible markup plus the prose that pages
// build at runtime from string literals inside <script> blocks.
function extractText(html) {
  const scripts = [];
  let body = html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, (m) => { scripts.push(m); return ' '; });

  const fromScripts = [];
  const literal = /(["'`])((?:\\.|(?!\1)[^\\])*?)\1/g;
  for (const s of scripts) {
    let m;
    while ((m = literal.exec(s))) {
      const raw = m[2];
      const text = stripTags(raw.replace(/\\n/g, ' ').replace(/\$\{[^}]*\}/g, ' '));
      // keep only prose-like strings (several words), skip code-ish ones
      if (/\S+\s+\S+\s+\S+/.test(text.trim()) && /[A-Za-z]{3}/.test(text)) {
        fromScripts.push(text);
      }
    }
  }
  return decodeEntities(stripTags(body) + ' ' + fromScripts.join(' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTitle(html, fallback) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? decodeEntities(m[1]).trim() : fallback;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function slugify(s) {
  return s.toLowerCase().replace(/\.html?$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// ---------------------------------------------------------------- page index

let index = null;
let indexBuiltAt = 0;
const INDEX_TTL_MS = 3000;

function buildIndex() {
  const catalog = JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf8'));
  const files = fs.readdirSync(PAGES_DIR).filter((f) => /\.html?$/i.test(f));
  const fileSet = new Set(files);
  const categoryOrder = catalog.categories.map((c) => c.id);

  const pages = [];
  const seen = new Set();
  catalog.pages.forEach((p, i) => {
    if (!fileSet.has(p.file)) return; // catalogued but missing on disk
    seen.add(p.file);
    pages.push({ ...p, order: i });
  });
  // Any HTML dropped into pages/ that is not catalogued still shows up.
  files.filter((f) => !seen.has(f)).sort().forEach((f, i) => {
    const html = fs.readFileSync(path.join(PAGES_DIR, f), 'utf8');
    pages.push({
      file: f,
      slug: slugify(f),
      category: 'other',
      title: extractTitle(html, f.replace(/\.html?$/i, '')),
      description: '',
      tags: [],
      order: 1000 + i,
    });
  });

  const slugs = new Set();
  for (const p of pages) {
    let s = p.slug || slugify(p.file);
    while (slugs.has(s)) s += '-2';
    slugs.add(s);
    p.slug = s;
    const full = path.join(PAGES_DIR, p.file);
    const html = fs.readFileSync(full, 'utf8');
    const stat = fs.statSync(full);
    p.size = stat.size;
    p.modified = stat.mtime.toISOString();
    p.originalTitle = extractTitle(html, '');
    p.text = extractText(html);
    p.words = p.text.split(' ').length;
  }

  pages.sort((a, b) =>
    (categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category)) || (a.order - b.order));

  const usedCats = new Set(pages.map((p) => p.category));
  return {
    site: catalog.site,
    categories: catalog.categories.filter((c) => usedCats.has(c.id)),
    pages,
    bySlug: new Map(pages.map((p) => [p.slug, p])),
  };
}

function getIndex() {
  const now = Date.now();
  if (!index || now - indexBuiltAt > INDEX_TTL_MS) {
    try {
      index = buildIndex();
      indexBuiltAt = now;
    } catch (err) {
      console.error('[index] failed to build:', err);
      if (!index) throw err;
    }
  }
  return index;
}

function publicPage(p) {
  const { text, order, ...rest } = p;
  return rest;
}

// ---------------------------------------------------------------- search

function search(q, limit = 60) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const results = [];
  for (const p of getIndex().pages) {
    const hay = p.text.toLowerCase();
    const meta = `${p.title} ${p.description} ${(p.tags || []).join(' ')} ${p.number || ''}`.toLowerCase();
    let score = 0;
    let ok = true;
    let firstPos = -1;
    for (const t of terms) {
      const inMeta = meta.includes(t);
      let count = 0;
      let pos = hay.indexOf(t);
      if (pos !== -1 && (firstPos === -1 || pos < firstPos)) firstPos = pos;
      while (pos !== -1 && count < 200) { count++; pos = hay.indexOf(t, pos + t.length); }
      if (!inMeta && !count) { ok = false; break; }
      score += (inMeta ? 50 : 0) + Math.min(count, 40);
    }
    if (!ok) continue;
    let snippet = '';
    if (firstPos !== -1) {
      const start = Math.max(0, firstPos - 70);
      const end = Math.min(p.text.length, firstPos + 150);
      snippet = (start > 0 ? '… ' : '') + p.text.slice(start, end).trim() + (end < p.text.length ? ' …' : '');
    }
    results.push({ slug: p.slug, title: p.title, category: p.category, number: p.number, score, snippet });
  }
  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}

// ---------------------------------------------------------------- fragments

// A few saved pages are bare widget fragments (no <html>/<head>) that rely on
// host-provided CSS variables. Wrap them in a full document that defines them.
const FRAGMENT_SHELL_HEAD = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>__TITLE__</title>
<style>
:root{
  --font-sans: "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif;
  --font-serif: Georgia, "Times New Roman", serif;
  --font-mono: "JetBrains Mono", "Cascadia Code", Consolas, "SFMono-Regular", Menlo, monospace;
  --border-radius-md: 8px;
  --border-radius-lg: 12px;
  --border-radius-xl: 16px;
  --color-background-primary: #ffffff;
  --color-background-secondary: #f5f4ef;
  --color-background-tertiary: #ebe9e2;
  --color-background-info: #e6f1fb;
  --color-background-success: #eaf3de;
  --color-background-warning: #faeeda;
  --color-background-danger: #fcebeb;
  --color-text-primary: #1f1e1d;
  --color-text-secondary: #5f5e5a;
  --color-text-tertiary: #888780;
  --color-text-info: #185fa5;
  --color-text-success: #3b6d11;
  --color-text-warning: #854f0b;
  --color-text-danger: #a32d2d;
  --color-border-primary: rgba(31,30,29,.4);
  --color-border-secondary: rgba(31,30,29,.25);
  --color-border-tertiary: rgba(31,30,29,.14);
  --color-border-info: #85b7eb;
  --color-border-success: #97c459;
  --color-border-warning: #ef9f27;
  --color-border-danger: #f09595;
}
@media (prefers-color-scheme: dark){
  :root{
    --color-background-primary: #262624;
    --color-background-secondary: #1f1e1d;
    --color-background-tertiary: #30302e;
    --color-background-info: #0c2a47;
    --color-background-success: #1d2e10;
    --color-background-warning: #3a2606;
    --color-background-danger: #3b1414;
    --color-text-primary: #f0eee6;
    --color-text-secondary: #c2c0b6;
    --color-text-tertiary: #9c9a92;
    --color-text-info: #85b7eb;
    --color-text-success: #97c459;
    --color-text-warning: #ef9f27;
    --color-text-danger: #f09595;
    --color-border-primary: rgba(240,238,230,.4);
    --color-border-secondary: rgba(240,238,230,.25);
    --color-border-tertiary: rgba(240,238,230,.14);
  }
}
html{background:var(--color-background-primary);}
body{margin:0 auto;max-width:860px;padding:24px 20px 48px;font-family:var(--font-sans);
  color:var(--color-text-primary);background:var(--color-background-primary);line-height:1.55;font-size:15px;}
</style>
</head>
<body>
`;

function wrapFragment(html, title) {
  return FRAGMENT_SHELL_HEAD.replace('__TITLE__', escapeHtml(title)) + html + '\n</body>\n</html>\n';
}

// Phone layout for every study page: public/mobile.css after the page's own CSS (end of <head>),
// plus a viewport tag for the few saved pages that have none.
function addMobileHead(html) {
  let head = '<link rel="stylesheet" href="/assets/mobile.css">';
  if (!/<meta[^>]+name=["']viewport["']/i.test(html)) head = '<meta name="viewport" content="width=device-width, initial-scale=1">\n' + head;
  return /<\/head>/i.test(html) ? html.replace(/<\/head>/i, `${head}\n</head>`) : head + html;
}

// ---------------------------------------------------------------- http

function send(res, status, body, type = 'text/plain; charset=utf-8', extra = {}) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-cache', ...extra });
  res.end(body);
}

function sendJson(res, obj, status = 200) {
  send(res, status, JSON.stringify(obj), MIME['.json']);
}

function serveStatic(res, baseDir, relPath) {
  const full = path.normalize(path.join(baseDir, relPath));
  if (!full.startsWith(baseDir + path.sep) && full !== baseDir) return send(res, 403, 'Forbidden');
  fs.readFile(full, (err, data) => {
    if (err) return notFound(res);
    send(res, 200, data, MIME[path.extname(full).toLowerCase()] || 'application/octet-stream');
  });
}

function notFound(res) {
  fs.readFile(path.join(PUBLIC_DIR, '404.html'), (err, data) => {
    send(res, 404, err ? 'Not found' : data, MIME['.html']);
  });
}

function serveRaw(res, page) {
  fs.readFile(path.join(PAGES_DIR, page.file), 'utf8', (err, html) => {
    if (err) return notFound(res);
    const isFragment = !/<html[\s>]/i.test(html);
    let out = isFragment ? wrapFragment(html, page.title) : html;
    // Study chat button when the page is opened on its own (chat.js stays idle inside the viewer's iframe).
    const tag = '<script src="/assets/chat.js" defer></script>';
    out = /<\/body>/i.test(out) ? out.replace(/<\/body>(?![\s\S]*<\/body>)/i, `${tag}\n</body>`) : out + tag;
    out = addMobileHead(out);
    send(res, 200, out, MIME['.html']);
  });
}

function handle(req, res) {
  let pathname;
  let params;
  try {
    const u = new URL(req.url, 'http://localhost');
    pathname = decodeURIComponent(u.pathname);
    params = u.searchParams;
  } catch {
    return send(res, 400, 'Bad request');
  }

  // Study chat bot (chat/chat-server.js): POST /api/chat streams the answer.
  if (pathname.startsWith('/api/chat')) {
    return chat.handle(req, res, pathname).catch((err) => {
      console.error(new Date().toISOString(), '[chat]', err);
      if (!res.headersSent) send(res, 500, 'Internal server error');
      else res.end();
    });
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');

  try {
    if (pathname === '/' || pathname === '/index.html') {
      return serveStatic(res, PUBLIC_DIR, 'index.html');
    }
    if (pathname === '/api/pages') {
      const idx = getIndex();
      return sendJson(res, { site: idx.site, categories: idx.categories, pages: idx.pages.map(publicPage) });
    }
    if (pathname === '/api/search') {
      return sendJson(res, { q: params.get('q') || '', results: search(params.get('q') || '') });
    }
    if (pathname === '/health') {
      return sendJson(res, { ok: true, pages: getIndex().pages.length, uptime: process.uptime() });
    }

    let m;
    if ((m = pathname.match(/^\/page\/([^/]+)\/?$/))) {
      if (!getIndex().bySlug.has(m[1])) return notFound(res);
      return serveStatic(res, PUBLIC_DIR, 'viewer.html');
    }
    if ((m = pathname.match(/^\/raw\/([^/]+)\/?$/))) {
      const page = getIndex().bySlug.get(m[1]);
      return page ? serveRaw(res, page) : notFound(res);
    }
    if ((m = pathname.match(/^\/assets\/(.+)$/))) {
      return serveStatic(res, PUBLIC_DIR, m[1]);
    }
    // Course PDFs, so chat answers can link to a slide / sheet / book page (#page=N).
    if ((m = pathname.match(/^\/files\/(slides|pdfs)\/(.+\.pdf)$/i))) {
      return serveStatic(res, path.join(ROOT, m[1]), m[2]);
    }
    if ((m = pathname.match(/^\/files\/books\/([a-z]+)\.pdf$/))) {
      const file = chat.BOOK_FILES[m[1]];
      return file ? serveStatic(res, path.join(ROOT, 'Folder'), file) : notFound(res);
    }
    return notFound(res);
  } catch (err) {
    console.error(err);
    return send(res, 500, 'Internal server error');
  }
}

chat.init(() => getIndex());

// Runs unattended in the background: log unexpected errors instead of exiting.
process.on('uncaughtException', (err) => console.error(new Date().toISOString(), 'uncaught:', err));
process.on('unhandledRejection', (err) => console.error(new Date().toISOString(), 'unhandled rejection:', err));

// Listen on IPv4 and IPv6 loopback so http://localhost:PORT works in every browser.
const servers = [HOST, '::1'].filter((h, i, a) => a.indexOf(h) === i).map((host, i) => {
  const srv = http.createServer(handle);
  srv.on('error', (err) => {
    if (i > 0) return; // IPv6 loopback is optional
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use — the hub is probably already running at http://localhost:${PORT}`);
      process.exit(0);
    }
    throw err;
  });
  srv.listen(PORT, host, () => {
    if (i === 0) console.log(`Field Theory Study Hub running at http://localhost:${PORT}  (${getIndex().pages.length} pages)`);
  });
  return srv;
});
