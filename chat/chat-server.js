// Study chat bot for the Field Theory Study Hub.
//
// POST /api/chat          {conversationId?, message, context, deep}  -> Server-Sent Events stream
// GET  /api/chat/status   -> {hasKey, sdk, model, knowledge}
// POST /api/chat/key      {key}  -> saves the Anthropic API key in data/chat-settings.json (this PC only)
//
// Claude answers from the professor's material first: it searches the slides, the exercise sheets,
// the hub's lecture notes / solutions and the textbooks with the `search_course` / `read_source`
// tools (all local, see knowledge.js), and uses web search / web fetch only when the course
// material does not cover a question.

const fs = require('fs');
const path = require('path');
const knowledge = require('./knowledge');
const claudeCode = require('./claude-code');

const ROOT = path.join(__dirname, '..');
const SETTINGS_FILE = path.join(ROOT, 'data', 'chat-settings.json');
const MODEL = 'claude-opus-5-5';

let Anthropic = null;
let sdkError = '';
try {
  Anthropic = require('@anthropic-ai/sdk');
  Anthropic = Anthropic.default || Anthropic;
} catch (err) {
  sdkError = 'The Claude SDK is not installed. Open a terminal in the project folder and run:  npm install';
}

// ------------------------------------------------------------------ settings / key

function readSettings() {
  try { return JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')); } catch { return {}; }
}

function apiKey() {
  return process.env.ANTHROPIC_API_KEY || readSettings().apiKey || '';
}

function saveKey(key) {
  const s = readSettings();
  if (key) s.apiKey = key; else delete s.apiKey;
  fs.mkdirSync(path.dirname(SETTINGS_FILE), { recursive: true });
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(s, null, 2));
  client = null;
}

let client = null;
let clientKey = '';
function getClient() {
  const key = apiKey();
  if (!client || clientKey !== key) {
    client = new Anthropic({ apiKey: key });
    clientKey = key;
  }
  return client;
}

// ------------------------------------------------------------------ prompt + tools

const SYSTEM = `You are the study assistant inside the "Field Theory Study Hub", a local web app a student uses to prepare for the university course "Field Theory" (WS 2026/27). The course has 9 lecture parts by the professor:
1 Maxwell's equations · 2 Plane waves · 3 Plane waves at interfaces · 4 Parallel-plate waveguides · 5 Rectangular waveguides · 6 Optical waveguides · 7 Antenna design 1 (antenna basics) · 8 Antenna design 2 (arrays, links) · 9 Dipoles and aperture antennas.
Slides are numbered <part>.<slide>, e.g. slide 3.21 is slide 21 of part 3.

## Where your knowledge comes from (in this order)
1. The professor's own material: lecture slides and exercise sheets. This is the reference for the exam.
2. The hub's pages: lecture notes (slide-by-slide transcriptions), worked exercise solutions, guides. They are built from the slides.
3. The textbooks the professor recommends: Balanis (Antenna Theory), Collin (Foundations for Microwave Engineering), and the hub's book-chapter pages (also Pozar, Born & Wolf).
4. The internet (web_search / web_fetch) — only when 1–3 do not cover the question, when the student asks for something outside the course (news, datasheets, history, a product), or to double-check a fact. Say clearly which parts come from the web.

Use the tools before answering anything course-specific:
- search_course finds slides, sheets, hub pages and book pages. Search with the words the slides would use; search again with other words if the first results are weak.
- read_source reads one result in full (a slide, a sheet page, a book page, or a whole hub page such as "page:lecture-3"). Read the slide before you quote its equation.
Do not answer from memory when the slides may say it differently.

## Professor's equations and methods first
- Solve problems with the professor's equations, notation and steps, as on the slides and in the hub's exercise solutions (e.g. phasors with e^{jωt}, Z₀ = 376.73 Ω, c₀ ≈ 3·10⁸ m/s, μ ≈ μ₀ for the materials in this course, polarization named from the Jones vector as on slide 2.20).
- If a book or a website uses another convention (e^{-iωt}, other sign of k, other symbols), say so in one line and give the slide version.
- If you know a slide has a misprint (the hub notes mark them), point it out.
- Cite where things come from: "slide 3.21", "Exercise 4, task 2", "Balanis p. 45". Slide numbers written like "slide 3.21" become links automatically. For hub pages and PDFs use the markdown links given in the tool results.

## The page the student is on
Every message starts with a <page_context> block: the page that is open, the section or slide in view, text the student selected, and some of the visible text. Use it to understand "this", "here", "this slide", "task b", "this equation". If text is selected, the question is most likely about that text. When the student asks about the open page, read it with read_source("page:<slug>") if the visible text is not enough. Never repeat the page_context block back.

## How to answer
- Answer in the language the student writes in.
- Start with the direct answer, then the explanation. Be clear and complete but not padded.
- For calculations: given → formula (with slide) → substitute → result with unit, step by step, like the worked solutions in the hub.
- Write math in LaTeX: inline $...$, display $$...$$. Use markdown headings, lists and tables where they help.
- If you are not sure, or the material does not say, say so instead of guessing.`;

const TOOLS = [
  {
    name: 'search_course',
    description: 'Search the course material on this PC: the professor\'s lecture slides (kind "slides", one result per slide with its clean transcription), the professor\'s exercise sheets ("sheets"), the hub\'s own pages — lecture notes, worked exercise solutions, guides, book-chapter pages ("hub") — and the textbooks Balanis and Collin ("books"). Returns the best-matching passages with an id, a reference (slide number / page), a link and a text excerpt. Use it before answering any course question.',
    eager_input_streaming: true,
    input_schema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search words, e.g. "Brewster angle TM", "cutoff frequency TE10 rectangular", "slide 5.12".' },
        kinds: {
          type: 'array', items: { type: 'string', enum: ['slides', 'sheets', 'hub', 'books'] },
          description: 'Limit the search to these kinds. Leave out to search everything (slides and sheets are ranked first).',
        },
        limit: { type: 'integer', description: 'Number of results, 1–12 (default 6).' },
      },
      required: ['query'],
    },
  },
  {
    name: 'read_source',
    description: 'Read one source in full: an id from search_course (e.g. "slide-3.21", "sheet-…", "book-balanis-45-0", "hub-lecture-3-4") or a whole hub page as "page:<slug>" (e.g. "page:lecture-3", "page:new-exercise-4"). Long pages are cut; pass `find` to read the part around a phrase.',
    eager_input_streaming: true,
    input_schema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Source id from search_course, or "page:<slug>".' },
        find: { type: 'string', description: 'Optional phrase; the returned window is centred on it.' },
      },
      required: ['id'],
    },
  },
  { type: 'web_search_20260209', name: 'web_search', max_uses: 5 },
  { type: 'web_fetch_20260209', name: 'web_fetch', max_uses: 4 },
];

function validInput(name, input) {
  if (!input || typeof input !== 'object') return false;
  if (name === 'search_course') {
    if (typeof input.query !== 'string' || !input.query.trim()) return false;
    if (input.kinds !== undefined && !(Array.isArray(input.kinds) && input.kinds.every((k) => typeof k === 'string'))) return false;
    if (input.limit !== undefined && typeof input.limit !== 'number') return false;
    return true;
  }
  if (name === 'read_source') {
    return typeof input.id === 'string' && !!input.id.trim() && (input.find === undefined || typeof input.find === 'string');
  }
  return false;
}

function runTool(name, input) {
  if (name === 'search_course') return knowledge.searchForTool(input.query, input.kinds, input.limit);
  if (name === 'read_source') return knowledge.read(input.id, input.find);
  return `Unknown tool ${name}`;
}

function statusFor(name, input) {
  if (name === 'search_course') return `Searching the course material: “${(input && input.query) || '…'}”`;
  if (name === 'read_source') return `Reading ${(input && input.id) || 'a source'}`;
  if (name === 'web_search') return 'Searching the web';
  if (name === 'web_fetch') return 'Reading a web page';
  return 'Working';
}

// ------------------------------------------------------------------ conversations

const conversations = new Map(); // id -> { messages, updated }
const MAX_AGE_MS = 12 * 60 * 60 * 1000;

function newId() { return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

function prune() {
  const now = Date.now();
  for (const [id, c] of conversations) if (now - c.updated > MAX_AGE_MS) conversations.delete(id);
}

function contextBlock(ctx) {
  if (!ctx || typeof ctx !== 'object') return '<page_context>\n(no page information)\n</page_context>';
  const clip = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
  const lines = [];
  if (ctx.title) lines.push(`page: ${clip(ctx.title, 200)}${ctx.slug ? ` (slug "${clip(ctx.slug, 80)}"${ctx.category ? `, category ${clip(ctx.category, 40)}` : ''})` : ''}`);
  else lines.push('page: the dashboard (overview of all pages)');
  if (ctx.section) lines.push(`section in view: ${clip(ctx.section, 200)}`);
  if (ctx.tab) lines.push(`open tab: ${clip(ctx.tab, 120)}`);
  if (ctx.selection) lines.push(`selected text: "${clip(ctx.selection, 1500)}"`);
  if (ctx.visible) lines.push(`visible text (excerpt): ${clip(ctx.visible, 2500)}`);
  return `<page_context>\n${lines.join('\n')}\n</page_context>`;
}

// ------------------------------------------------------------------ http handlers

function readBody(req, limit = 200000) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const parts = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('too large')); req.destroy(); } else parts.push(c); });
    req.on('end', () => resolve(Buffer.concat(parts).toString('utf8')));
    req.on('error', reject);
  });
}

function json(res, obj, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' });
  res.end(JSON.stringify(obj));
}

function isLocal(req) {
  const a = req.socket.remoteAddress || '';
  return a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1';
}

function errorText(err) {
  if (Anthropic && err instanceof Anthropic.AuthenticationError) return 'The API key was rejected. Open ⚙ in the chat and paste a valid key.';
  if (Anthropic && err instanceof Anthropic.PermissionDeniedError) return 'This API key has no access to the model. Check your Anthropic Console account.';
  if (Anthropic && err instanceof Anthropic.RateLimitError) return 'Too many requests right now (rate limit). Wait a minute and ask again.';
  if (Anthropic && err instanceof Anthropic.BadRequestError) return `The request was rejected: ${err.message}`;
  if (Anthropic && err instanceof Anthropic.APIConnectionError) return 'No connection to the Claude API. Check the internet connection.';
  if (Anthropic && err instanceof Anthropic.APIError) return `Claude API error ${err.status || ''}: ${err.message}`;
  return `Error: ${err && err.message ? err.message : err}`;
}

async function handleChat(req, res) {
  let body;
  try { body = JSON.parse(await readBody(req)); } catch { return json(res, { error: 'bad request' }, 400); }
  const question = String(body.message || '').trim().slice(0, 8000);
  if (!question) return json(res, { error: 'empty message' }, 400);

  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  const sse = (obj) => { if (!res.writableEnded) res.write(`data: ${JSON.stringify(obj)}\n\n`); };
  let closed = false;
  let current = null; // the stream in flight, aborted when the browser stops / closes the chat
  res.on('close', () => { closed = true; if (current) { try { current.abort(); } catch { /* ignore */ } } });

  if (!Anthropic) { sse({ type: 'error', message: sdkError }); return res.end(); }
  if (!apiKey()) { sse({ type: 'error', code: 'no_key', message: 'No Anthropic API key yet. Open ⚙ in the chat and paste your key.' }); return res.end(); }

  prune();
  let id = body.conversationId;
  let conv = id && conversations.get(id);
  let restarted = false;
  if (!conv) {
    restarted = !!id;
    id = newId();
    conv = { messages: [], updated: Date.now() };
    conversations.set(id, conv);
  }
  sse({ type: 'start', conversationId: id, restarted });

  // Work on a copy; it replaces the stored history only when the turn finished cleanly.
  const messages = conv.messages.slice();
  messages.push({ role: 'user', content: `${contextBlock(body.context)}\n\n${question}` });

  const sources = new Map();
  const api = getClient();
  let jsonRetries = 0;
  let rounds = 0;

  try {
    while (!closed) {
      if (++rounds > 14) { sse({ type: 'text', text: '\n\n_(Stopped: too many tool steps for one answer.)_' }); break; }
      const stream = api.beta.messages.stream({
        model: MODEL,
        max_tokens: 32000,
        system: SYSTEM,
        tools: TOOLS,
        messages,
        thinking: { type: 'adaptive', display: 'summarized' },
        output_config: { effort: body.deep ? 'high' : 'medium' },
        cache_control: { type: 'ephemeral' },
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
      });
      current = stream;

      for await (const ev of stream) {
        if (ev.type === 'content_block_start') {
          const b = ev.content_block;
          if (b.type === 'tool_use' || b.type === 'server_tool_use') sse({ type: 'status', text: statusFor(b.name, b.input) });
          else if (b.type === 'thinking') sse({ type: 'status', text: 'Thinking…' });
          else if (b.type === 'text') sse({ type: 'status', text: '' });
        } else if (ev.type === 'content_block_delta') {
          if (ev.delta.type === 'text_delta') sse({ type: 'text', text: ev.delta.text });
          else if (ev.delta.type === 'thinking_delta' && ev.delta.thinking) sse({ type: 'thinking', text: ev.delta.thinking });
        }
      }

      let msg;
      try {
        msg = await stream.finalMessage();
        jsonRetries = 0;
      } catch (err) {
        if ((Anthropic && err instanceof Anthropic.APIError) || closed || jsonRetries++ >= 2) throw err;
        sse({ type: 'status', text: 'Connection hiccup — retrying…' });
        continue;
      }

      // collect web sources cited in the text
      for (const b of msg.content) {
        if (b.type === 'text' && Array.isArray(b.citations)) {
          for (const c of b.citations) if (c.url) sources.set(c.url, c.title || c.url);
        }
        if (b.type === 'tool_use') sse({ type: 'status', text: statusFor(b.name, b.input) });
      }

      if (msg.stop_reason === 'refusal') {
        sse({ type: 'text', text: '\n\n_(Claude declined to answer this request.)_' });
        break;
      }
      messages.push({ role: 'assistant', content: msg.content });

      if (msg.stop_reason === 'pause_turn') continue; // server tool (web search) wants to keep going

      const toolUses = msg.content.filter((b) => b.type === 'tool_use');
      if (msg.stop_reason !== 'tool_use' || !toolUses.length) {
        if (msg.stop_reason === 'max_tokens') sse({ type: 'text', text: '\n\n_(The answer hit the length limit — ask “continue”.)_' });
        break;
      }
      if (msg.stop_reason === 'max_tokens') throw new Error('A tool call was cut off. Please ask again.');

      const results = toolUses.map((t) => {
        if (!validInput(t.name, t.input)) {
          return { type: 'tool_result', tool_use_id: t.id, is_error: true, content: `Invalid input for ${t.name}: ${JSON.stringify(t.input)}` };
        }
        try {
          return { type: 'tool_result', tool_use_id: t.id, content: runTool(t.name, t.input) };
        } catch (err) {
          return { type: 'tool_result', tool_use_id: t.id, is_error: true, content: String(err && err.message || err) };
        }
      });
      messages.push({ role: 'user', content: results });
    }

    if (!closed) {
      conv.messages = messages;
      conv.updated = Date.now();
      if (sources.size) sse({ type: 'sources', items: [...sources].slice(0, 12).map(([url, title]) => ({ url, title })) });
      sse({ type: 'done', conversationId: id });
    }
  } catch (err) {
    if (!closed) {
      console.error(new Date().toISOString(), '[chat]', err && err.message ? err.message : err);
      sse({ type: 'error', code: (Anthropic && err instanceof Anthropic.AuthenticationError) ? 'bad_key' : 'api', message: errorText(err) });
    }
  }
  res.end();
}

// The pay-per-use Claude API mode is OFF unless FT_ENABLE_PAID_API=1 is set, so the hub can never spend money by itself.
const PAID_API = process.env.FT_ENABLE_PAID_API === '1';

async function handle(req, res, pathname) {
  if (pathname === '/api/chat/status' && req.method === 'GET') {
    const cc = await claudeCode.status(/[?&]refresh=1/.test(req.url));
    return json(res, { cc, paidApi: PAID_API, hasKey: PAID_API && !!apiKey(), sdk: !!Anthropic, model: MODEL, knowledge: knowledge.stats() });
  }
  // Free AI answers: Claude Code signed in with the user's Claude subscription (chat/claude-code.js).
  if (pathname === '/api/chat/cc' && req.method === 'POST') {
    let body;
    try { body = JSON.parse(await readBody(req, 60000)); } catch { return json(res, { error: 'bad request' }, 400); }
    return claudeCode.handle(req, res, body);
  }
  if (!PAID_API && (pathname === '/api/chat/key' || pathname === '/api/chat')) {
    return json(res, { error: 'The paid Claude API mode is turned off in this hub.' }, 403);
  }
  if (pathname === '/api/chat/key' && req.method === 'POST') {
    if (!isLocal(req)) return json(res, { error: 'only from this PC' }, 403);
    let body;
    try { body = JSON.parse(await readBody(req, 5000)); } catch { return json(res, { error: 'bad request' }, 400); }
    const key = String(body.key || '').trim();
    if (key && !/^sk-ant-[A-Za-z0-9_\-]{20,}$/.test(key)) return json(res, { error: 'That does not look like an Anthropic API key (it starts with sk-ant-).' }, 400);
    saveKey(key);
    return json(res, { ok: true, hasKey: !!apiKey() });
  }
  // Free search mode (no AI, no key): the best slides / sheets / hub passages / book pages for a question + page context.
  if (pathname === '/api/chat/search' && req.method === 'POST') {
    let body;
    try { body = JSON.parse(await readBody(req, 50000)); } catch { return json(res, { error: 'bad request' }, 400); }
    return json(res, knowledge.searchGrouped(String(body.message || ''), body.context && typeof body.context === 'object' ? body.context : {}));
  }
  if (pathname === '/api/chat' && req.method === 'POST') return handleChat(req, res);
  return json(res, { error: 'not found' }, 404);
}

module.exports = { handle, init: knowledge.init };
