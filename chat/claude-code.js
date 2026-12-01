// Answers chat questions with Claude Code on this PC (the `claude` command), signed in with the user's
// Claude subscription — so questions use the plan's normal usage and never paid API credits.
//
// Safety for "must not cost money":
//   - API-key variables are removed from the child's environment, so Claude Code cannot fall back to API billing;
//   - before answering, `claude auth status` must report a Claude-subscription login (not an API key / Console login);
//   - no tools, no MCP servers, no plugins: Claude only reads the slides the hub hands it and writes an answer.
//
// POST /api/chat/cc {conversationId?, message, context} -> Server-Sent Events (start, status, text, sources, done, error)

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, execFile } = require('child_process');
const knowledge = require('./knowledge');

const ROOT = path.join(__dirname, '..');
const WORK_DIR = path.join(ROOT, 'data', 'claude-chat'); // empty folder Claude Code runs in (no project files, no CLAUDE.md)
const TIMEOUT_MS = 4 * 60 * 1000;

const SYSTEM = `You answer questions from a student inside the "Field Theory Study Hub" (university course Field Theory, WS 2026/27, 9 lecture parts: 1 Maxwell's equations, 2 Plane waves, 3 Plane waves at interfaces, 4 Parallel-plate waveguides, 5 Rectangular waveguides, 6 Optical waveguides, 7 Antenna basics, 8 Arrays and links, 9 Dipoles and apertures). Slides are numbered <part>.<slide>.

Rules:
- Use ONLY the professor's slides given in the <slides> blocks of this conversation as your source of facts, equations and methods. Do not bring in formulas, methods or facts that are not on those slides. You may explain them in simpler words, connect them, and do the algebra/arithmetic with them.
- If the given slides do not cover the question, say so plainly and name the closest slides. Never invent slide content.
- Use the professor's notation and conventions exactly as on the slides.
- Cite slides as plain text "slide 3.21" — never as markdown links; the hub turns them into links itself.
- Each message starts with <page_context>: the page, slide or section the student is looking at and text they selected. Use it to understand "this", "here", "this slide". Do not repeat it back.
- Answer in the language the student writes in. Start with the direct answer, then explain. For calculations: given → slide formula → substitution → result with unit.
- Write math in LaTeX: inline $...$, display $$...$$. Use short markdown headings/lists where they help.
- The complete text of ALL the professor's slides is in the folder ./slides (lecture-1.md … lecture-9.md, one "## Slide N.K – title" section per slide). When the slides given in the message are not enough (a formula or step is missing), search that folder with Grep / Read before answering — e.g. Grep for "cut-off" or "Slide 5.18". Read nothing else; there is nothing else.`;

// ------------------------------------------------------------------ finding claude.exe

function candidates() {
  const appdata = process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');
  const local = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  return [
    process.env.FT_CLAUDE_PATH,
    path.join(appdata, 'npm', 'node_modules', '@anthropic-ai', 'claude-code', 'bin', 'claude.exe'),
    path.join(os.homedir(), '.local', 'bin', 'claude.exe'),
    path.join(local, 'Programs', 'claude', 'claude.exe'),
    path.join(appdata, 'npm', 'node_modules', '@anthropic-ai', 'claude-code', 'bin', 'claude'),
    path.join(os.homedir(), '.local', 'bin', 'claude'),
    '/usr/local/bin/claude',
  ].filter(Boolean);
}

function findClaude() {
  for (const c of candidates()) {
    try { if (fs.statSync(c).isFile()) return c; } catch { /* next */ }
  }
  return '';
}

function cleanEnv() {
  const env = { ...process.env };
  // never let Claude Code use pay-per-use API billing
  for (const k of ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ANTHROPIC_BASE_URL', 'CLAUDE_CODE_USE_BEDROCK', 'CLAUDE_CODE_USE_VERTEX', 'CLAUDE_CODE_USE_FOUNDRY', 'ANTHROPIC_MODEL']) delete env[k];
  env.CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC = '1';
  return env;
}

// ------------------------------------------------------------------ status (cached)

let statusCache = null;
let statusAt = 0;

function status(force = false) {
  return new Promise((resolve) => {
    if (!force && statusCache && Date.now() - statusAt < 30000) return resolve(statusCache);
    const exe = findClaude();
    const done = (s) => { statusCache = s; statusAt = Date.now(); resolve(s); };
    if (!exe) return done({ installed: false, loggedIn: false, ok: false, reason: 'Claude Code is not installed on this PC.' });
    execFile(exe, ['auth', 'status'], { env: cleanEnv(), timeout: 20000, windowsHide: true }, (err, stdout) => {
      let j = null;
      try { j = JSON.parse(String(stdout).trim()); } catch { /* not json */ }
      if (!j) return done({ installed: true, loggedIn: false, ok: false, reason: 'Could not read the Claude Code sign-in status.' });
      const method = String(j.authMethod || '');
      // only a Claude-subscription login (claude.ai) is accepted — anything else could be billed per use
      const paid = method !== 'claude.ai' || (j.apiProvider && j.apiProvider !== 'firstParty');
      if (!j.loggedIn) return done({ installed: true, loggedIn: false, ok: false, method, reason: 'Claude Code is not signed in. Run  claude auth login --claudeai  once in a terminal.' });
      if (paid) return done({ installed: true, loggedIn: true, ok: false, method, reason: `Claude Code is signed in with "${method}", which is billed per use. Sign in with your Claude subscription instead:  claude auth logout  then  claude auth login --claudeai` });
      done({ installed: true, loggedIn: true, ok: true, method, plan: j.subscriptionType || j.planTier || '' });
    });
  });
}

// ------------------------------------------------------------------ prompt

function clip(s, n) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, n); }

function contextBlock(ctx) {
  const lines = [];
  if (ctx.title) lines.push(`page: ${clip(ctx.title, 200)}`); else lines.push('page: the dashboard');
  if (ctx.section) lines.push(`in view: ${clip(ctx.section, 200)}`);
  if (ctx.tab) lines.push(`open tab: ${clip(ctx.tab, 120)}`);
  if (ctx.selection) lines.push(`selected text: "${clip(ctx.selection, 1500)}"`);
  if (ctx.visible) lines.push(`visible text (excerpt): ${clip(ctx.visible, 1800)}`);
  return `<page_context>\n${lines.join('\n')}\n</page_context>`;
}

function slidesFor(message, ctx) {
  const r = knowledge.searchGrouped(message, ctx);
  const list = [...r.focus, ...r.groups.flatMap((g) => g.items)];
  // full text of each slide (search results only carry an excerpt)
  const full = list.slice(0, 9).map((it) => ({ ...it, text: knowledge.slideText(it.id) || it.excerpt }));
  return full;
}

function buildPrompt(message, ctx, slides) {
  const blocks = slides.map((s) => `<slide ref="${s.ref}" title="${s.title.replace(/"/g, "'")}">\n${s.text}\n</slide>`).join('\n');
  return `${contextBlock(ctx)}\n\n<slides>\n${blocks || '(no matching slides found)'}\n</slides>\n\nQuestion: ${message}`;
}

// The only files Claude can read: one markdown file per lecture with every slide's transcription.
let slidesWritten = 0;
function writeSlideFiles() {
  const dir = path.join(WORK_DIR, 'slides');
  const src = path.join(ROOT, 'data', 'knowledge', 'slides.json');
  let mtime = 0;
  try { mtime = fs.statSync(src).mtimeMs; } catch { return; }
  if (slidesWritten === mtime && fs.existsSync(path.join(dir, 'lecture-1.md'))) return;
  fs.mkdirSync(dir, { recursive: true });
  const bySlide = JSON.parse(fs.readFileSync(src, 'utf8'));
  const decks = {};
  for (const c of bySlide) {
    const d = c.ref.split('.')[0];
    (decks[d] = decks[d] || { title: c.doc, parts: [] }).parts.push(`## ${c.title}\n${knowledge.slideText(c.id)}\n`);
  }
  for (const [d, v] of Object.entries(decks)) {
    fs.writeFileSync(path.join(dir, `lecture-${d}.md`), `# Lecture ${d}: ${v.title}\n\n${v.parts.join('\n')}`);
  }
  slidesWritten = mtime;
}

// ------------------------------------------------------------------ conversations

const sessions = new Map(); // conversationId -> { sessionId, updated }

function newId() { return 'cc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

// ------------------------------------------------------------------ handler

async function handle(req, res, body) {
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  const sse = (o) => { if (!res.writableEnded) res.write(`data: ${JSON.stringify(o)}\n\n`); };
  const message = clip(body.message, 6000);
  const ctx = body.context && typeof body.context === 'object' ? body.context : {};
  if (!message) { sse({ type: 'error', message: 'Empty question.' }); return res.end(); }

  const st = await status();
  if (!st.ok) { sse({ type: 'error', code: 'cc_unavailable', message: st.reason }); return res.end(); }

  let id = body.conversationId;
  let conv = id && sessions.get(id);
  if (!conv) { id = newId(); conv = { sessionId: '', updated: Date.now() }; sessions.set(id, conv); }
  sse({ type: 'start', conversationId: id });

  const slides = slidesFor(message, ctx);
  sse({ type: 'status', text: slides.length ? `Reading ${slides.length} slides: ${slides.slice(0, 4).map((s) => s.ref).join(', ')}${slides.length > 4 ? '…' : ''}` : 'No matching slides — asking anyway' });

  fs.mkdirSync(WORK_DIR, { recursive: true });
  try { writeSlideFiles(); } catch (err) { console.error('[claude-code] slide files:', err.message); }
  // Read-only tools, confined to WORK_DIR (= the slide files) by --restricted; nothing can run or be written.
  const args = ['-p', '--output-format', 'stream-json', '--verbose', '--include-partial-messages',
    '--tools', 'Read,Grep,Glob', '--allowedTools', 'Read,Grep,Glob', '--restricted', '--strict-mcp-config',
    '--safe-mode', '--disable-slash-commands', '--permission-mode', 'dontAsk', '--model', 'sonnet',
    '--append-system-prompt', SYSTEM];
  if (conv.sessionId) args.push('--resume', conv.sessionId);

  const child = spawn(findClaude(), args, { cwd: WORK_DIR, env: cleanEnv(), windowsHide: true });
  let closed = false;
  res.on('close', () => { closed = true; try { child.kill(); } catch { /* gone */ } });
  const timer = setTimeout(() => { try { child.kill(); } catch { /* gone */ } }, TIMEOUT_MS);

  child.stdin.end(buildPrompt(message, ctx, slides));

  let buf = '';
  let gotText = false;
  let answer = '';
  let resultErr = '';
  let stderr = '';
  child.stderr.on('data', (d) => { stderr += d; });
  child.stdout.on('data', (d) => {
    buf += d;
    let k;
    while ((k = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, k).trim();
      buf = buf.slice(k + 1);
      if (!line) continue;
      let ev;
      try { ev = JSON.parse(line); } catch { continue; }
      if (ev.session_id) conv.sessionId = ev.session_id;
      if (ev.type === 'stream_event' && ev.event) {
        const e = ev.event;
        if (e.type === 'content_block_start' && e.content_block && e.content_block.type === 'thinking') sse({ type: 'status', text: 'Thinking…' });
        if (e.type === 'content_block_start' && e.content_block && e.content_block.type === 'tool_use') sse({ type: 'status', text: 'Looking up more slides…' });
        if (e.type === 'content_block_delta' && e.delta && e.delta.type === 'text_delta') { gotText = true; answer += e.delta.text; sse({ type: 'text', text: e.delta.text }); }
      } else if (ev.type === 'assistant' && !gotText && ev.message && Array.isArray(ev.message.content)) {
        // no partial chunks arrived (older CLI): send the whole text
        const t = ev.message.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
        if (t) { gotText = true; answer += t; sse({ type: 'text', text: t }); }
      } else if (ev.type === 'result') {
        if (ev.is_error || (ev.subtype && ev.subtype !== 'success')) resultErr = String(ev.result || ev.subtype || 'error');
        else if (!gotText && ev.result) { gotText = true; answer += String(ev.result); sse({ type: 'text', text: String(ev.result) }); }
      }
    }
  });

  child.on('error', (err) => { resultErr = `Could not start Claude Code: ${err.message}`; });
  child.on('close', (code) => {
    clearTimeout(timer);
    if (closed) return;
    conv.updated = Date.now();
    if (resultErr || (!gotText && code !== 0)) {
      const msg = resultErr || clip(stderr, 400) || `Claude Code stopped (exit ${code}).`;
      statusCache = null; // re-check the sign-in next time
      sse({ type: 'error', code: 'cc_error', message: /log ?in|auth|credential|401/i.test(msg) ? `${msg}\nSign in once in a terminal:  claude auth login --claudeai` : msg });
    } else {
      // slides cited in the answer first (also ones Claude looked up itself), then the rest that were handed to it
      // only numbers written as slide references ("slide 5.18", "slides 5.17 and 5.18"), not values like 6.56 GHz
      const cited = [...new Set([...answer.matchAll(/\bslides?\s+((?:[1-9]\.\d{1,2}(?:\s*(?:,|and|&|–|-|to|or)\s*)?)+)/gi)]
        .flatMap((m) => [...m[1].matchAll(/([1-9])\.(\d{1,2})/g)].map((x) => `${x[1]}.${x[2]}`)))];
      const list = [];
      const seen = new Set();
      for (const ref of cited) {
        const text = knowledge.slideText(`slide-${ref}`);
        if (!text || seen.has(ref)) continue;
        seen.add(ref);
        const [d, n] = ref.split('.');
        const known = slides.find((s) => s.ref === ref);
        list.push({ url: `/page/lecture-${d}#s${d}-${n}`, title: known ? known.title : `Slide ${ref} – ${text.split('\n')[0].slice(0, 70)}` });
      }
      sse({ type: 'sources', label: 'Slides cited in the answer', items: list.length ? list : slides.map((s) => ({ url: s.page || s.pdf, title: s.title })) });
      sse({ type: 'done', conversationId: id });
    }
    res.end();
  });
}

module.exports = { handle, status, findClaude };
