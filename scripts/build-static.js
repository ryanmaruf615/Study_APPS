// Builds a static copy of the Study Hub (dist/) that GitHub Pages can host.
//
//   node scripts/build-static.js                 -> site served from the domain root
//   BASE_PATH=/Study_APPS node scripts/build-static.js   -> site served under /Study_APPS/
//
// What changes compared with the local server (node server.js):
//   - /api/pages and the page search come from pre-built JSON files (searched in the browser)
//   - the study chat works in its free "slide search" mode (no Claude answers: those need a
//     server and a private key, which a public website cannot hold)
//   - the textbook PDFs in Folder/ and their text (data/knowledge/books.json) are NOT published,
//     because they are copyrighted books
//
// The local server is untouched: node server.js still works exactly as before.

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const BASE = (process.env.BASE_PATH || '').replace(/\/+$/, '').replace(/^(?!\/|$)/, '/');

// server.js starts listening when required, so load only its pure helpers by evaluating
// the part of the file before the http section.
function loadServerHelpers() {
  const src = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
  const cut = src.indexOf('// ---------------------------------------------------------------- http');
  if (cut < 0) throw new Error('server.js layout changed: http section marker not found');
  const body = src.slice(0, cut)
    .replace(/^const chat = require\(.*$/m, '')
    .replace(/^chat\.BOOK_FILES = .*$/m, '');
  const fn = new Function('require', '__dirname', 'process', `${body}\nreturn { buildIndex, wrapFragment, publicPage, addMobileHead };`);
  return fn(require, ROOT, process);
}

// ------------------------------------------------------------------ path rewriting

const BASE_RE = BASE.replace(/\//g, '\\/');

// Absolute app paths ("/assets/…", '/page/…', `/raw/…`, url(/assets/…)) get the base path in front,
// and the few pathname regexes (/^\/raw\//, /^\/page\//, /^\/(?:raw|page)\//) learn about it too.
function rewrite(text) {
  if (!BASE) return text;
  return text
    .replace(/(["'`(])\/(assets|page|raw|files|api)\//g, `$1${BASE}/$2/`)
    // links and redirects to the dashboard ("/"): href="/", location.href = '/', location.replace('/')
    .replace(/(href=|location\.href\s*=\s*|location\.(?:replace|assign)\()(["'`])\/(?=["'`?#])/g, `$1$2${BASE}/`)
    // the dashboard keeps its filters in the address: history.replaceState(null, '', qs ? `/?${qs}` : '/')
    .replace(/(replaceState\([^;]*?)`\/\?/g, `$1\`${BASE}/?`)
    .replace(/(replaceState\([^;]*?: )'\/'\)/g, `$1'${BASE}/')`)
    .replace(/\^\\\/(?=(?:raw|page|\(\?:raw\|page\))\\\/)/g, `^${BASE_RE}\\/`);
}

const SHIM_TAG = `<script>window.HUB_BASE=${JSON.stringify(BASE)};</script><script src="${BASE}/assets/static-mode.js"></script>`;

// The shim has to run before any page script calls fetch(), so it goes first in <head>.
function injectShim(html) {
  if (/<head[^>]*>/i.test(html)) return html.replace(/<head[^>]*>/i, (m) => `${m}\n${SHIM_TAG}`);
  if (/<html[^>]*>/i.test(html)) return html.replace(/<html[^>]*>/i, (m) => `${m}\n${SHIM_TAG}`);
  return SHIM_TAG + html;
}

// ------------------------------------------------------------------ file helpers

function write(rel, data) {
  const full = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, data);
}

const TEXT_EXT = new Set(['.html', '.js', '.css']);

function copyTree(srcDir, destRel) {
  for (const ent of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const src = path.join(srcDir, ent.name);
    const rel = path.join(destRel, ent.name);
    if (ent.isDirectory()) { copyTree(src, rel); continue; }
    const ext = path.extname(ent.name).toLowerCase();
    if (TEXT_EXT.has(ext)) {
      let text = rewrite(fs.readFileSync(src, 'utf8'));
      if (ext === '.html') text = injectShim(text);
      write(rel, text);
    } else {
      fs.mkdirSync(path.dirname(path.join(OUT, rel)), { recursive: true });
      fs.copyFileSync(src, path.join(OUT, rel));
    }
  }
}

function copyPdfs(srcDir, destRel) {
  if (!fs.existsSync(srcDir)) return 0;
  let n = 0;
  for (const ent of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const src = path.join(srcDir, ent.name);
    if (ent.isDirectory()) { n += copyPdfs(src, path.join(destRel, ent.name)); continue; }
    if (!/\.pdf$/i.test(ent.name)) continue;
    write(path.join(destRel, ent.name), fs.readFileSync(src));
    n++;
  }
  return n;
}

// ------------------------------------------------------------------ build

function main() {
  const helpers = loadServerHelpers();
  const index = helpers.buildIndex();

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  // Static assets (/assets/*), plus the dashboard and the 404 page at the site root.
  copyTree(PUBLIC_DIR, 'assets');
  write('index.html', fs.readFileSync(path.join(OUT, 'assets', 'index.html')));
  write('404.html', fs.readFileSync(path.join(OUT, 'assets', '404.html')));

  // Browser-side replacements for the server API.
  write('assets/static-mode.js', fs.readFileSync(path.join(__dirname, 'static-mode.js')));
  write('api/pages.json', JSON.stringify({
    site: index.site, categories: index.categories, pages: index.pages.map(helpers.publicPage),
  }));
  write('api/search-index.json', JSON.stringify(index.pages.map((p) => ({
    slug: p.slug, title: p.title, description: p.description, tags: p.tags, number: p.number,
    category: p.category, modified: p.modified, text: p.text,
  }))));

  // Slide-search data for the chat (slides + exercise sheets; the textbooks stay private).
  for (const kind of ['slides', 'sheets']) {
    const f = path.join(ROOT, 'data', 'knowledge', `${kind}.json`);
    if (fs.existsSync(f)) write(`api/knowledge/${kind}.json`, fs.readFileSync(f));
  }
  const kn = fs.readFileSync(path.join(ROOT, 'chat', 'knowledge.js'), 'utf8');
  write('assets/knowledge.js', [
    '// Browser build of chat/knowledge.js (made by scripts/build-static.js).',
    '(function () {',
    '  const module = { exports: {} };',
    '  const files = window.__HUB_KNOWLEDGE_FILES || {};',
    "  const require = (name) => name === 'path' ? { join: (...a) => a.join('/') }",
    "    : name === 'fs' ? { readFileSync: (p) => { const k = String(p).split('/').pop(); if (!(k in files)) throw new Error('missing ' + k); return files[k]; } }",
    "    : (() => { throw new Error('cannot load ' + name + ' in the browser'); })();",
    "  const __dirname = '';",
    kn,
    '  window.HubKnowledge = module.exports;',
    '})();',
    '',
  ].join('\n'));

  // One viewer per page (/page/<slug>/) and the raw study page it frames (/raw/<slug>/).
  const viewer = fs.readFileSync(path.join(OUT, 'assets', 'viewer.html'));
  const chatTag = `<script src="${BASE}/assets/chat.js" defer></script>`;
  for (const p of index.pages) {
    write(`page/${p.slug}/index.html`, viewer);
    const html = fs.readFileSync(path.join(ROOT, 'pages', p.file), 'utf8');
    let out = /<html[\s>]/i.test(html) ? html : helpers.wrapFragment(html, p.title);
    out = /<\/body>/i.test(out) ? out.replace(/<\/body>(?![\s\S]*<\/body>)/i, `${chatTag}\n</body>`) : out + chatTag;
    out = helpers.addMobileHead(out);
    write(`raw/${p.slug}/index.html`, injectShim(rewrite(out)));
  }

  // Course PDFs that chat answers link to (slides and exercise sheets). Textbooks are left out.
  const nSlides = copyPdfs(path.join(ROOT, 'slides'), 'files/slides');
  const nSheets = copyPdfs(path.join(ROOT, 'pdfs'), 'files/pdfs');

  write('.nojekyll', '');
  console.log(`Built ${index.pages.length} pages, ${nSlides + nSheets} PDFs into dist/ (base path: "${BASE || '/'}")`);
}

main();
