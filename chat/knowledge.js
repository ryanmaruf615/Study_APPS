// Offline course knowledge for the chat bot: a small BM25 search over
//   data/knowledge/slides.json  – professor's slides (one chunk per slide, with the lecture-page transcription)
//   data/knowledge/sheets.json  – professor's exercise sheets (one chunk per page)
//   data/knowledge/books.json   – Balanis + Collin textbooks (one chunk per ~1800 characters)
//   the hub pages themselves    – lecture notes, worked solutions, guides, book-chapter pages (from server.js's page index)
// Rebuild the JSON files with:  python tools/build_knowledge.py

const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'data', 'knowledge');
const KIND_WEIGHT = { slides: 1.6, sheets: 1.35, hub: 1.0, books: 0.75 };
const BOOK_FILES = {
  balanis: 'Antenna Theory Analysis and Design 3rd ed.pdf',
  collin: 'Collin. Foundations for Microwave Engineering.pdf',
};
const SHEET_FILES = {}; // doc name -> file under pdfs/, filled from the chunk data

let getHubIndex = () => ({ pages: [] });
let fileChunks = [];
let hubChunks = [];
let hubStamp = '';
let all = [];
let byId = new Map();
let df = new Map();
let avgLen = 1;

// ------------------------------------------------------------------ text helpers

const STOP = new Set('the a an of and or to in on for is are be by with as at from this that it its we our you your can will which what how why when where who does do did not no if then than there their these those into over under about also use used using between'.split(' '));

function tokens(s) {
  return String(s).toLowerCase()
    .normalize('NFKC')
    // spelling variants the slides, books and questions mix
    .replace(/cut[-\s]?off/g, 'cutoff')
    .replace(/wave[-\s]guide/g, 'waveguide')
    .replace(/\b(te|tm)\s*[_-]?\s*(\d)\s*,?\s*(\d)\b/g, '$1$2$3')
    .split(/[^\p{L}\p{N}]+/u)
    .filter((t) => t && (t.length > 1 || /[α-ωΑ-Ω]/.test(t)) && !STOP.has(t));
}

// ------------------------------------------------------------------ loading

function loadFile(kind) {
  try {
    return JSON.parse(fs.readFileSync(path.join(DIR, `${kind}.json`), 'utf8'));
  } catch {
    return [];
  }
}

function hubFromIndex() {
  const idx = getHubIndex();
  const out = [];
  for (const p of idx.pages || []) {
    const text = p.text || '';
    const size = 1600;
    let i = 0;
    let part = 0;
    while (i < text.length) {
      // cut on a word boundary
      let end = Math.min(text.length, i + size);
      if (end < text.length) { const sp = text.lastIndexOf(' ', end); if (sp > i + size * 0.6) end = sp; }
      const piece = text.slice(i, end).trim();
      i = end;
      if (!piece) continue;
      part++;
      out.push({
        id: `hub-${p.slug}-${part}`, kind: 'hub', doc: p.title, ref: `page:${p.slug}`,
        title: `${p.title} (hub page${p.number ? `, ${p.number}` : ''}, ${p.category})`, text: piece, slug: p.slug,
      });
    }
  }
  return out;
}

function rebuild() {
  const idx = getHubIndex();
  const stamp = (idx.pages || []).map((p) => `${p.slug}:${p.modified}`).join('|');
  if (stamp === hubStamp && all.length) return;
  hubStamp = stamp;
  hubChunks = hubFromIndex();
  all = fileChunks.concat(hubChunks);
  byId = new Map(all.map((c) => [c.id, c]));
  df = new Map();
  let total = 0;
  for (const c of all) {
    const toks = tokens(`${c.title} ${c.text}`);
    c.len = toks.length || 1;
    total += c.len;
    const tf = new Map();
    for (const t of toks) tf.set(t, (tf.get(t) || 0) + 1);
    c.tf = tf;
    for (const t of tf.keys()) df.set(t, (df.get(t) || 0) + 1);
  }
  avgLen = total / Math.max(1, all.length);
}

let lastCheck = 0;
function ensure() {
  const now = Date.now();
  if (!all.length || now - lastCheck > 60000) { lastCheck = now; rebuild(); }
}

function init(hubIndexFn) {
  getHubIndex = hubIndexFn;
  fileChunks = [...loadFile('slides'), ...loadFile('sheets'), ...loadFile('books')];
  for (const c of fileChunks) if (c.kind === 'sheets' && c.file) SHEET_FILES[c.doc] = c.file;
  all = [];
  hubStamp = '';
}

function stats() {
  ensure();
  const count = (k) => all.filter((c) => c.kind === k).length;
  return { slides: count('slides'), sheets: count('sheets'), hub: count('hub'), books: count('books') };
}

// ------------------------------------------------------------------ links

function linkFor(c) {
  if (c.kind === 'slides') {
    const [d, s] = c.ref.split('.');
    return { page: `/page/lecture-${d}#s${d}-${s}`, pdf: `/files/slides/${d}.pdf#page=${s}` };
  }
  if (c.kind === 'hub') return { page: `/page/${c.slug}` };
  if (c.kind === 'books') {
    const key = c.id.split('-')[1];
    const pg = c.ref.replace(/\D/g, '');
    return BOOK_FILES[key] ? { pdf: `/files/books/${key}.pdf#page=${pg}` } : {};
  }
  if (c.kind === 'sheets' && c.file) {
    const pg = c.ref.replace(/\D/g, '');
    return { pdf: `/files/pdfs/${c.file.split('/').map(encodeURIComponent).join('/')}#page=${pg}` };
  }
  return {};
}

// ------------------------------------------------------------------ search

function search(query, kinds, limit = 6) {
  ensure();
  const want = Array.isArray(kinds) && kinds.length ? new Set(kinds) : null;
  const q = tokens(query);
  const k1 = 1.4, b = 0.7, N = all.length;
  const refs = [...String(query).matchAll(/\b([1-8])\.(\d{1,2})\b/g)].map((m) => `${m[1]}.${m[2]}`);
  const scored = [];
  for (const c of all) {
    if (want && !want.has(c.kind)) continue;
    let s = 0;
    for (const t of q) {
      const f = c.tf.get(t);
      if (!f) continue;
      const n = df.get(t) || 0;
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * c.len / avgLen));
    }
    if (c.kind === 'slides' && refs.includes(c.ref)) s += 25;
    if (s <= 0) continue;
    scored.push([s * (KIND_WEIGHT[c.kind] || 1), c]);
  }
  scored.sort((x, y) => y[0] - x[0]);
  // at most 3 chunks of the same hub page / book in the top list, so results stay varied
  const per = new Map();
  const out = [];
  for (const [s, c] of scored) {
    const key = c.kind === 'hub' ? c.slug : c.kind === 'books' ? c.doc : c.id;
    const n = per.get(key) || 0;
    if (n >= (c.kind === 'books' ? 3 : 2)) continue;
    per.set(key, n + 1);
    out.push({ score: s, c });
    if (out.length >= limit) break;
  }
  return out;
}

function excerpt(text, query, size) {
  if (text.length <= size) return text;
  const q = tokens(query);
  const low = text.toLowerCase();
  let best = 0;
  for (const t of q) { const i = low.indexOf(t); if (i >= 0) { best = i; break; } }
  const start = Math.max(0, best - Math.floor(size / 3));
  return (start > 0 ? '… ' : '') + text.slice(start, start + size) + (start + size < text.length ? ' …' : '');
}

function searchForTool(query, kinds, limit) {
  const n = Math.max(1, Math.min(12, Math.round(limit || 6)));
  const hits = search(query, kinds, n);
  if (!hits.length) return `No results for "${query}". Try other words (the words the slides would use), or another kind.`;
  return hits.map(({ c }, i) => {
    const l = linkFor(c);
    const links = [l.page && `hub link: ${l.page}`, l.pdf && `PDF: ${l.pdf}`].filter(Boolean).join(' · ');
    return `[${i + 1}] id: ${c.id} · kind: ${c.kind} · ${c.title}\nsource: ${c.doc}${c.kind === 'slides' ? ` · slide ${c.ref}` : c.kind === 'hub' ? '' : ` · ${c.ref}`}${links ? `\n${links}` : ''}\n${excerpt(c.text, query, c.kind === 'books' ? 1100 : 1400)}`;
  }).join('\n\n---\n\n');
}

function read(id, find) {
  ensure();
  id = String(id).trim();
  if (id.startsWith('page:')) {
    const slug = id.slice(5);
    const p = (getHubIndex().pages || []).find((x) => x.slug === slug);
    if (!p) return `No hub page "${slug}". Use search_course with kinds ["hub"] to find the slug.`;
    const text = p.text || '';
    const size = 14000;
    let start = 0;
    if (find) { const i = text.toLowerCase().indexOf(String(find).toLowerCase()); if (i >= 0) start = Math.max(0, i - 3000); }
    const part = text.slice(start, start + size);
    return `Hub page: ${p.title} (${p.category}) · link: /page/${p.slug}\n${start > 0 ? '… ' : ''}${part}${start + size < text.length ? `\n… (page continues; ${text.length - start - size} more characters — call read_source again with "find")` : ''}`;
  }
  const c = byId.get(id) || byId.get(id.replace(/^slide\s*/i, 'slide-'));
  if (!c) return `No source with id "${id}". Use an id from search_course, e.g. "slide-3.21", or "page:<slug>".`;
  const l = linkFor(c);
  let text = c.text;
  if (find && text.length > 8000) text = excerpt(text, find, 8000);
  // for book pages add the next chunk so a derivation is not cut in the middle
  let extra = '';
  if (c.kind === 'books') {
    const m = c.id.match(/^book-(\w+)-(\d+)-(\d+)$/);
    if (m) {
      const next = byId.get(`book-${m[1]}-${m[2]}-${+m[3] + 1}`) || byId.get(`book-${m[1]}-${+m[2] + 1}-0`);
      if (next) extra = `\n\n(next part, ${next.ref})\n${next.text}`;
    }
  }
  return `${c.title}\nsource: ${c.doc}${l.page ? ` · hub link: ${l.page}` : ''}${l.pdf ? ` · PDF: ${l.pdf}` : ''}\n\n${text}${extra}`;
}

// ------------------------------------------------------------------ free search mode (no AI)
// The chat window's default: answers a question with the best passages, grouped by source, and uses
// the page context (slide in view, selected text, page) when the question itself is vague.

const GENERIC = new Set(('explain explanation explained what whats mean means meaning show tell me please slide slides page pages here ' +
  'this that these it task tasks help how why give find search look about solve solution solutions step steps question questions answer ' +
  'does is are simple simply word words example examples part section again more detail details understand dont don know can could ' +
  'would should want need im am my more other else used where lecture exercise sheet related topic same see get').split(' '));

// Only the professor's slides are searched (each slide carries its lecture-page transcription).
const GROUPS = [
  { key: 'slides', label: 'Professor’s slides', kinds: ['slides'], n: 8 },
];

function displayText(c) {
  if (c.kind === 'slides') {
    const m = c.text.match(/^Transcription \(lecture page\):\n([\s\S]*?)\n\nSlide text \(PDF/);
    if (m) return m[1].trim();
    return c.text.replace(/^Slide text \(PDF, math may be garbled\):\n/, '').trim();
  }
  return c.text;
}

function item(c, query, size = 420) {
  const l = linkFor(c);
  return { id: c.id, kind: c.kind, title: c.title, doc: c.doc, ref: c.ref, page: l.page || '', pdf: l.pdf || '', excerpt: excerpt(displayText(c).replace(/\s+/g, ' '), query, size) };
}

function clip(s, n) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, n); }

function searchGrouped(message, ctx = {}) {
  ensure();
  const msg = clip(message, 500);
  const meaningful = tokens(msg).filter((t) => !GENERIC.has(t) && !/^\d+$/.test(t));
  const refs = [...msg.matchAll(/\b([1-8])\.(\d{1,2})\b/g)].map((m) => `${m[1]}.${m[2]}`);
  const sectionSlide = (String(ctx.section || '').match(/^Slide ([1-8]\.\d{1,2})/) || [])[1];
  const sectionTitle = clip(String(ctx.section || '').replace(/^Slide [\d.]+\s*[–-]\s*/, ''), 160);
  const vague = meaningful.length === 0 && !refs.length;

  let query = msg;
  let from = 'your question';
  if (vague) {
    if (ctx.selection) { query = clip(ctx.selection, 300); from = 'the text you selected'; }
    else if (sectionTitle) { query = sectionTitle; from = sectionSlide ? `slide ${sectionSlide} (in view)` : 'the part of the page in view'; }
    else if (ctx.tab) { query = clip(ctx.tab, 120); from = 'the open tab'; }
    else if (ctx.title) { query = clip(ctx.title, 160); from = 'the open page'; }
  } else if (ctx.selection && /\b(this|that|it|selected|selection|here)\b/i.test(msg)) {
    query = `${msg} ${clip(ctx.selection, 200)}`;
    from = 'your question + the selected text';
  }

  // the slide(s) the question points at: typed numbers, or the slide in view for "this slide" questions
  const focusRefs = refs.length ? refs : (sectionSlide && (vague || /\b(this|here|current)\b/i.test(msg)) ? [sectionSlide] : []);
  const focus = focusRefs.map((r) => byId.get(`slide-${r}`)).filter(Boolean).map((c) => item(c, query, 900));
  const seen = new Set(focus.map((f) => f.id));

  const groups = [];
  for (const g of GROUPS) {
    const raw = search(query, g.kinds, g.n + 3);
    const best = raw.length ? raw[0].score : 0;
    // drop weak matches (e.g. a slide that only shares one common word with the question)
    const hits = raw.filter((h, i) => h.score >= best * (i < 3 ? 0.25 : 0.45)).map((h) => h.c).filter((c) => !seen.has(c.id)).slice(0, g.n);
    hits.forEach((c) => seen.add(c.id));
    if (hits.length) groups.push({ key: g.key, label: g.label, items: hits.map((c) => item(c, query)) });
  }
  const terms = [...new Set(tokens(query).filter((t) => t.length > 2 && !GENERIC.has(t)))].slice(0, 12);
  return { query, from, focus, groups, terms };
}

function slideText(id) {
  ensure();
  const c = byId.get(id);
  return c ? displayText(c) : '';
}

module.exports = { init, search, searchForTool, searchGrouped, slideText, read, stats, BOOK_FILES };
