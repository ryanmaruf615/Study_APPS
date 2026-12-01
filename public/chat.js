/* Field Theory Study Hub — floating study chat (Claude).
   Loaded on the dashboard, in the page viewer and on standalone pages (/raw/…, only when not inside the viewer).
   Every question is sent together with what is on screen: the open page, the slide / section in view,
   the open tab, text you selected and an excerpt of the visible text — so “explain this” works.
   Server side: chat/chat-server.js (POST /api/chat, Server-Sent Events). Press A to open / close. */
(() => {
  if (window.FTChat) return;
  const inViewerFrame = window.top !== window && /^\/raw\//.test(location.pathname);
  if (inViewerFrame) return; // the viewer around this page has its own chat button

  const STORE_KEY = 'ftchat.v1';
  const KATEX = 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/';
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || null; } catch { return null; } },
    set(v) { try { localStorage.setItem(STORE_KEY, JSON.stringify(v)); } catch { /* private mode */ } },
  };

  // ---------------------------------------------------------------- styles
  const css = `
#ftchat-fab,#ftchat{--c-bg:var(--bg-elev,#1f2442);--c-sunk:var(--bg-sunk,#191d34);--c-page:var(--bg,#151829);--c-ink:var(--ink,#eef0fb);
  --c-ink2:var(--ink-2,#a9afcf);--c-ink3:var(--ink-3,#6f7699);--c-line:var(--line,#2a3053);--c-line2:var(--line-strong,#3b4374);
  --c-acc:#1fb6c9;--c-acc2:#4b86ff;--c-accsoft:color-mix(in srgb,#1fb6c9 16%,transparent);font-family:"Inter","Segoe UI",system-ui,sans-serif}
#ftchat-fab{position:fixed;right:20px;bottom:20px;z-index:2147483000;display:inline-flex;align-items:center;gap:8px;
  padding:11px 17px 11px 14px;border-radius:999px;border:0;cursor:pointer;color:#fff;
  background:linear-gradient(135deg,#1fdccf 0%,#4b86ff 100%);font:600 14px/1 "Inter","Segoe UI",system-ui,sans-serif;
  box-shadow:0 6px 22px rgba(0,0,0,.3),0 1px 3px rgba(0,0,0,.2);transition:transform .15s,box-shadow .15s}
#ftchat-fab:hover{transform:translateY(-2px);box-shadow:0 10px 26px rgba(0,0,0,.34)}
#ftchat-fab svg{width:19px;height:19px}
#ftchat-fab.on{background:var(--c-ink);color:var(--c-page)}
body:has(.coach-fab) #ftchat-fab{right:142px}
#ftchat{position:fixed;right:20px;bottom:76px;z-index:2147483001;width:min(470px,calc(100vw - 32px));height:min(680px,calc(100vh - 110px));
  min-width:320px;min-height:320px;max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);resize:both;overflow:hidden;
  display:flex;flex-direction:column;background:var(--c-bg);color:var(--c-ink);border:1px solid var(--c-line2);border-radius:16px;
  box-shadow:0 18px 50px rgba(0,0,0,.38),0 2px 8px rgba(0,0,0,.2);font-size:14px;line-height:1.55;animation:ftc-in .16s ease-out}
#ftchat[hidden]{display:none}
@keyframes ftc-in{from{opacity:0;transform:translateY(8px) scale(.98)}}
#ftchat *{box-sizing:border-box}
.ftc-head{display:flex;align-items:center;gap:8px;padding:10px 10px 10px 14px;border-bottom:1px solid var(--c-line)}
.ftc-logo{flex:none;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#1fdccf,#4b86ff)}
.ftc-logo svg{width:17px;height:17px}
.ftc-ttl{flex:1;min-width:0}
.ftc-t{font:600 15px/1.2 "Poppins","Inter",system-ui,sans-serif}
.ftc-ctx{display:flex;align-items:center;gap:5px;margin-top:2px;font:500 11.5px/1.3 "Inter",system-ui,sans-serif;color:var(--c-ink3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ftc-ctx b{color:var(--c-acc);font-weight:600}
.ftc-ib{flex:none;width:30px;height:30px;border-radius:8px;border:1px solid var(--c-line);background:var(--c-sunk);color:var(--c-ink2);cursor:pointer;display:grid;place-items:center;padding:0}
.ftc-ib:hover{color:var(--c-ink);border-color:var(--c-line2)}
.ftc-ib svg{width:15px;height:15px}
.ftc-body{flex:1;overflow-y:auto;padding:14px 14px 6px;overscroll-behavior:contain}
.ftc-empty{color:var(--c-ink2);font-size:13.5px}
.ftc-empty h4{margin:2px 0 6px;color:var(--c-ink);font:600 15px/1.3 "Poppins","Inter",system-ui,sans-serif}
.ftc-empty p{margin:0 0 12px}
.ftc-sugg{display:flex;flex-direction:column;gap:6px}
.ftc-sugg button{text-align:left;padding:8px 11px;border-radius:10px;border:1px solid var(--c-line);background:var(--c-sunk);color:var(--c-ink);cursor:pointer;font:500 13px/1.35 "Inter",system-ui,sans-serif}
.ftc-sugg button:hover{border-color:var(--c-acc)}
.ftc-msg{margin:0 0 14px}
.ftc-msg.user{display:flex;flex-direction:column;align-items:flex-end}
.ftc-msg.user .ftc-bub{max-width:88%;padding:8px 12px;border-radius:14px 14px 4px 14px;background:var(--c-accsoft);border:1px solid color-mix(in srgb,var(--c-acc) 35%,transparent);white-space:pre-wrap;word-wrap:break-word}
.ftc-where{font:500 10.5px/1.3 "JetBrains Mono",Consolas,monospace;color:var(--c-ink3);margin-top:3px;max-width:88%;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ftc-msg.bot .ftc-bub{word-wrap:break-word}
.ftc-bub p{margin:0 0 8px}
.ftc-bub h1,.ftc-bub h2,.ftc-bub h3,.ftc-bub h4{margin:12px 0 6px;font:600 14.5px/1.35 "Poppins","Inter",system-ui,sans-serif;color:var(--c-ink)}
.ftc-bub h1{font-size:16px}.ftc-bub h2{font-size:15.5px}
.ftc-bub ul,.ftc-bub ol{margin:0 0 8px;padding-left:20px}
.ftc-bub li{margin:2px 0}
.ftc-bub li.l2{margin-left:18px;list-style:circle}.ftc-bub li.l3{margin-left:34px;list-style:square}
.ftc-bub code{font:12.5px/1.5 "JetBrains Mono",Consolas,monospace;background:var(--c-sunk);padding:1px 5px;border-radius:5px}
.ftc-bub pre{margin:0 0 8px;padding:9px 11px;background:var(--c-sunk);border-radius:9px;overflow-x:auto}
.ftc-bub pre code{background:none;padding:0}
.ftc-bub blockquote{margin:0 0 8px;padding:6px 11px;border-left:3px solid var(--c-acc);background:var(--c-sunk);border-radius:0 8px 8px 0;color:var(--c-ink2)}
.ftc-bub table{border-collapse:collapse;margin:0 0 8px;font-size:13px;display:block;overflow-x:auto}
.ftc-bub th,.ftc-bub td{border:1px solid var(--c-line2);padding:4px 8px;text-align:left}
.ftc-bub th{background:var(--c-sunk)}
.ftc-bub hr{border:0;border-top:1px solid var(--c-line);margin:10px 0}
.ftc-bub a{color:var(--c-acc);text-decoration:underline;text-decoration-style:dotted;text-underline-offset:2px}
.ftc-bub a.slide{font-weight:600}
.ftc-bub .katex-display{margin:6px 0 10px;overflow-x:auto;overflow-y:hidden;padding:6px 8px;background:var(--c-sunk);border-radius:8px;border-left:3px solid var(--c-acc)}
.ftc-bub .katex{font-size:1.06em}
.ftc-status{display:flex;align-items:center;gap:8px;color:var(--c-ink3);font-size:12.5px;margin:2px 0 8px}
.ftc-status:empty{display:none}
.ftc-dot{width:12px;height:12px;border-radius:50%;border:2px solid var(--c-line2);border-top-color:var(--c-acc);animation:ftc-spin .8s linear infinite;flex:none}
@keyframes ftc-spin{to{transform:rotate(360deg)}}
.ftc-think{margin:0 0 8px;font-size:12px;color:var(--c-ink3)}
.ftc-think summary{cursor:pointer;user-select:none}
.ftc-think div{white-space:pre-wrap;margin-top:4px;padding:6px 9px;border-left:2px solid var(--c-line2);max-height:180px;overflow:auto}
.ftc-src{margin:4px 0 0;padding:7px 10px;border:1px solid var(--c-line);border-radius:9px;font-size:12px;color:var(--c-ink2)}
.ftc-src b{display:block;margin-bottom:2px;color:var(--c-ink2)}
.ftc-src a{display:block;color:var(--c-acc);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ftc-err{padding:8px 11px;border-radius:10px;background:color-mix(in srgb,#e5484d 14%,transparent);border:1px solid color-mix(in srgb,#e5484d 40%,transparent);color:var(--c-ink);font-size:13px}
.ftc-err button{margin-top:6px}
.ftc-foot{border-top:1px solid var(--c-line);padding:8px 10px 10px;background:var(--c-sunk)}
.ftc-sel{display:none;align-items:center;gap:6px;margin:0 0 6px;padding:4px 6px 4px 9px;border-radius:8px;background:var(--c-accsoft);font-size:12px;color:var(--c-ink2)}
.ftc-sel.on{display:flex}
.ftc-sel span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ftc-sel button{border:0;background:none;color:var(--c-ink2);cursor:pointer;font-size:14px;line-height:1;padding:2px 4px}
.ftc-row{display:flex;gap:8px;align-items:flex-end}
.ftc-in{flex:1;min-height:40px;max-height:160px;resize:none;padding:9px 11px;border-radius:11px;border:1px solid var(--c-line2);background:var(--c-bg);color:var(--c-ink);font:14px/1.45 "Inter",system-ui,sans-serif;outline:none}
.ftc-in:focus{border-color:var(--c-acc)}
.ftc-send{flex:none;height:40px;min-width:40px;padding:0 12px;border-radius:11px;border:0;cursor:pointer;color:#fff;background:linear-gradient(135deg,#1fdccf,#4b86ff);font:600 13px/1 "Inter",system-ui,sans-serif;display:grid;place-items:center}
.ftc-send.stop{background:#e5484d}
.ftc-send svg{width:17px;height:17px}
.ftc-opts{display:flex;align-items:center;gap:12px;margin-top:6px;font-size:11.5px;color:var(--c-ink3)}
.ftc-opts label{display:inline-flex;align-items:center;gap:5px;cursor:pointer}
.ftc-opts input{accent-color:#1fb6c9;margin:0}
.ftc-opts .sp{flex:1}
.ftc-set{position:absolute;inset:52px 0 0 0;background:var(--c-bg);padding:16px;overflow:auto;z-index:2}
.ftc-set[hidden]{display:none}
.ftc-set h4{margin:0 0 8px;font:600 15px/1.3 "Poppins","Inter",system-ui,sans-serif}
.ftc-set p{margin:0 0 10px;color:var(--c-ink2);font-size:13px}
.ftc-set input{width:100%;padding:9px 11px;border-radius:10px;border:1px solid var(--c-line2);background:var(--c-sunk);color:var(--c-ink);font:13px "JetBrains Mono",Consolas,monospace}
.ftc-btn{padding:8px 13px;border-radius:10px;border:1px solid var(--c-line2);background:var(--c-sunk);color:var(--c-ink);cursor:pointer;font:600 13px/1 "Inter",system-ui,sans-serif}
.ftc-btn.pri{background:linear-gradient(135deg,#1fdccf,#4b86ff);border:0;color:#fff}
.ftc-set .row{display:flex;gap:8px;margin:8px 0 14px;flex-wrap:wrap}
.ftc-set .ok{color:#3fb950}.ftc-set .bad{color:#e5484d}
.ftc-rs{font-size:13.5px}
.ftc-q{color:var(--c-ink3);font-size:12px;margin:0 0 8px}
.ftc-q b{color:var(--c-ink2);font-weight:600}
.ftc-rs h5{margin:12px 0 6px;font:600 12px/1.3 "Inter",system-ui,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:var(--c-acc)}
.ftc-rs h5:first-of-type{margin-top:4px}
.ftc-card{padding:9px 11px;border:1px solid var(--c-line);border-radius:11px;background:var(--c-page);margin-bottom:7px}
.ftc-card.focus{border-color:var(--c-acc);background:var(--c-accsoft)}
.ftc-card .t{font-weight:600;color:var(--c-ink);line-height:1.35}
.ftc-card .t a{color:inherit;text-decoration:none}.ftc-card .t a:hover{text-decoration:underline}
.ftc-card .x{margin-top:4px;color:var(--c-ink2);font-size:13px;line-height:1.5;white-space:pre-line;overflow-wrap:anywhere}
.ftc-card mark{background:color-mix(in srgb,#ffd33d 35%,transparent);color:inherit;border-radius:3px;padding:0 1px}
.ftc-card .l{display:flex;gap:12px;margin-top:6px;font-size:12px}
.ftc-card .l a{color:var(--c-acc);text-decoration:none;font-weight:600}.ftc-card .l a:hover{text-decoration:underline}
.ftc-more{border:0;background:none;color:var(--c-acc);cursor:pointer;font:600 12.5px/1 "Inter",system-ui,sans-serif;padding:4px 0}
.ftc-none{color:var(--c-ink2)}
.ftc-set ul{margin:0 0 10px;padding-left:18px;color:var(--c-ink2);font-size:13px}
.ftc-set a{color:var(--c-acc)}
@media (max-width:560px){#ftchat-fab span{display:none}#ftchat-fab{padding:13px}body:has(.coach-fab) #ftchat-fab{right:80px}
  #ftchat{right:8px;left:8px;width:auto;bottom:74px;height:min(76vh,calc(100vh - 100px));resize:none;min-width:0}}
@media print{#ftchat-fab,#ftchat{display:none!important}}
:root[data-theme="light"] #ftchat-fab,:root[data-theme="light"] #ftchat{--c-acc:#0a8fb0}
`;
  const style = document.createElement('style');
  style.id = 'ftchat-css';
  style.textContent = css;
  document.head.appendChild(style);

  const I = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 10.5h7M8.5 14h4.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M12 5l7 7-7 7"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
  };

  // ---------------------------------------------------------------- DOM
  const fab = document.createElement('button');
  fab.id = 'ftchat-fab';
  fab.type = 'button';
  fab.title = 'Study chat — ask anything about the course, the page you are on or your selection (A)';
  fab.innerHTML = `${I.chat}<span>Ask</span>`;

  const win = document.createElement('section');
  win.id = 'ftchat';
  win.hidden = true;
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', 'Study chat');
  win.innerHTML = `
  <div class="ftc-head">
    <div class="ftc-logo">${I.chat}</div>
    <div class="ftc-ttl"><div class="ftc-t">Study chat</div><div class="ftc-ctx" id="ftc-ctx"></div></div>
    <button class="ftc-ib" id="ftc-new" type="button" title="New chat">${I.plus}</button>
    <button class="ftc-ib" id="ftc-gear" type="button" title="Settings (API key)">${I.gear}</button>
    <button class="ftc-ib" id="ftc-x" type="button" title="Close (Esc)">${I.x}</button>
  </div>
  <div class="ftc-body" id="ftc-body"></div>
  <div class="ftc-foot">
    <div class="ftc-sel" id="ftc-sel"><span></span><button type="button" title="Don't use the selection">✕</button></div>
    <div class="ftc-row">
      <textarea class="ftc-in" id="ftc-in" rows="1" placeholder="Ask about this page, a slide, an exercise…"></textarea>
      <button class="ftc-send" id="ftc-send" type="button" title="Send (Enter)">${I.send}</button>
    </div>
    <div class="ftc-opts">
      <label id="ftc-ai-l" title="On: Claude writes an answer from the professor’s slides (your Claude plan, no extra cost, 10–30 s). Off: just list the matching slides." style="display:none"><input type="checkbox" id="ftc-ai"> Claude answer</label>
      <label title="Claude thinks longer — better for derivations and tricky exercises, a bit slower"><input type="checkbox" id="ftc-deep"> Think harder</label>
      <span class="sp"></span><span>Enter = send · Shift+Enter = new line</span>
    </div>
  </div>
  <div class="ftc-set" id="ftc-set" hidden></div>`;

  function mount() {
    document.body.appendChild(fab);
    document.body.appendChild(win);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  const $ = (id) => win.querySelector('#' + id);
  const body = $('ftc-body');
  const input = $('ftc-in');
  const sendBtn = $('ftc-send');
  const selBox = $('ftc-sel');
  const setPanel = $('ftc-set');

  // ---------------------------------------------------------------- state
  const saved = store.get() || {};
  let conversationId = saved.conversationId || null;
  let items = Array.isArray(saved.items) ? saved.items : []; // {role:'user'|'bot', text, where, sources, error}
  let busy = null; // AbortController while streaming
  let selection = '';
  // mode: 'cc'     = Claude Code answers from the slides (signed in with the Claude plan — no extra cost)
  //       'search' = free slide search (no AI, offline) — also the fallback when Claude Code is not set up
  //       'ai'     = pay-per-use Claude API (only when the hub was started with FT_ENABLE_PAID_API=1 and a key)
  let mode = 'search';
  let ccStatus = null;
  let modeChecked = 0;
  let modePending = null;
  const wantAI = () => $('ftc-ai').checked;
  $('ftc-ai').checked = saved.useAI !== false;
  function checkMode(force) {
    if (modePending) return modePending;
    if (!force && Date.now() - modeChecked < 20000) return Promise.resolve();
    modePending = loadMode(force).finally(() => { modePending = null; });
    return modePending;
  }
  async function loadMode(force) {
    modeChecked = Date.now();
    try {
      const st = await (await fetch(`/api/chat/status${force ? '?refresh=1' : ''}`, { cache: 'no-store' })).json();
      ccStatus = st.cc || null;
      mode = st.cc && st.cc.ok ? 'cc' : st.paidApi && st.hasKey && st.sdk ? 'ai' : 'search';
    } catch { mode = 'search'; }
    applyMode();
  }
  function effMode() { return mode === 'cc' && !wantAI() ? 'search' : mode; }
  function applyMode() {
    const m = effMode();
    const s = m === 'search';
    win.querySelector('.ftc-t').textContent = m === 'cc' ? 'Ask Claude · slides only' : s ? 'Slide search' : 'Study chat';
    input.placeholder = s ? 'Search the professor’s slides — a topic, formula or question…' : 'Ask about this slide, a formula, a task… (answers only from the slides)';
    $('ftc-ai-l').style.display = mode === 'cc' ? '' : 'none';
    $('ftc-deep').closest('label').style.display = m === 'ai' ? '' : 'none';
    $('ftc-gear').style.display = m === 'ai' ? '' : 'none'; // the API-key settings only matter for the (paid) API mode
    win.querySelector('.ftc-opts .sp + span').textContent = s ? 'Enter = search · only the professor’s slides' : 'Enter = send · Shift+Enter = new line';
    if (!items.length) renderEmpty();
  }
  $('ftc-deep').checked = !!saved.deep;
  const persist = () => store.set({ conversationId, items: items.slice(-60), deep: $('ftc-deep').checked, useAI: $('ftc-ai').checked });

  // ---------------------------------------------------------------- page context
  function frameDoc() {
    const f = document.getElementById('frame');
    try { return f && f.contentDocument && f.contentDocument.body ? f.contentDocument : null; } catch { return null; }
  }
  function targetDoc() { return frameDoc() || document; }

  function pageMeta() {
    const p = window.HubPage;
    if (p) {
      const word = { lectures: 'Lecture', newexercises: 'New Exercise', exercises: 'Exercise' }[p.category];
      const label = word && p.number ? `${word} ${String(p.number).replace(/^N/, '')}` : '';
      const title = label && !p.title.toLowerCase().includes(label.toLowerCase()) ? `${label} · ${p.title}` : p.title;
      return { slug: p.slug, title, category: p.category };
    }
    const m = location.pathname.match(/^\/(?:raw|page)\/([^/]+)/);
    if (m) return { slug: decodeURIComponent(m[1]), title: document.title.replace(/ · Field Theory Hub$/, ''), category: '' };
    return { slug: '', title: '', category: 'dashboard' };
  }

  function sectionInView(doc) {
    const w = doc.defaultView;
    if (!w) return '';
    const line = w.innerHeight * 0.35;
    const slides = doc.querySelectorAll('.sl[data-s]');
    if (slides.length) {
      let best = null;
      for (const s of slides) {
        const r = s.getBoundingClientRect();
        if (r.height === 0) continue;
        if (r.top <= line) best = s; else break;
      }
      best = best || slides[0];
      const h = best.querySelector('h3');
      return `Slide ${best.dataset.s}${h ? ' – ' + h.textContent.trim() : ''}`;
    }
    let best = '';
    for (const h of doc.querySelectorAll('h1,h2,h3,h4')) {
      const r = h.getBoundingClientRect();
      if (!r.height || !h.offsetParent) continue;
      if (r.top <= line) best = h.textContent.trim(); else if (best) break;
    }
    return best.replace(/\s+/g, ' ').slice(0, 160);
  }

  function openTab(doc) {
    const el = doc.querySelector('[role="tab"][aria-selected="true"], .tabs .active, .tab.active, .tab.on, .tabs .on, nav .active, .tb.on, .tabbar .active');
    const t = el && el.textContent.replace(/\s+/g, ' ').trim();
    return t && t.length < 80 ? t : '';
  }

  function visibleText(doc) {
    const w = doc.defaultView;
    if (!w) return '';
    const H = w.innerHeight;
    const out = [];
    let n = 0;
    for (const el of doc.querySelectorAll('h1,h2,h3,h4,p,li,td,th,figcaption,pre,summary,.eq,.key,.res,.box,blockquote')) {
      if (el.closest('#ftchat,.coach-win')) continue;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H || !r.height) continue;
      if (el.parentElement && el.parentElement.closest('p,li,td,th,.eq,blockquote,pre')) continue; // already counted with its parent
      const t = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t) continue;
      out.push(t);
      n += t.length;
      if (n > 2600) break;
    }
    return out.join('\n').slice(0, 2600);
  }

  function gatherContext() {
    const doc = targetDoc();
    const meta = pageMeta();
    const ctx = { ...meta };
    if (meta.category !== 'dashboard') {
      try {
        ctx.section = sectionInView(doc);
        ctx.tab = openTab(doc);
        ctx.visible = visibleText(doc);
      } catch { /* page not ready */ }
    } else {
      const q = document.querySelector('input[type="search"]');
      if (q && q.value) ctx.visible = `search box: ${q.value}`;
    }
    if (selection) ctx.selection = selection;
    return ctx;
  }

  function contextLabel(ctx) {
    if (!ctx || ctx.category === 'dashboard' || !ctx.title) return 'Dashboard';
    return [ctx.title, ctx.section && ctx.section !== ctx.title ? ctx.section : '', ctx.tab].filter(Boolean).join(' · ');
  }

  function refreshContextChip() {
    const ctx = gatherContext();
    $('ftc-ctx').innerHTML = `<b>Looking at:</b> <span>${esc(contextLabel(ctx))}</span>`;
    $('ftc-ctx').title = contextLabel(ctx);
  }

  // selection tracking (in the viewer the page is inside the iframe)
  function trackSelection(doc) {
    if (!doc || doc.__ftcSel) return;
    doc.__ftcSel = true;
    doc.addEventListener('selectionchange', () => {
      const s = doc.getSelection && doc.getSelection();
      const t = s ? String(s).replace(/\s+/g, ' ').trim() : '';
      if (t && t.length > 1 && !(s.anchorNode && s.anchorNode.parentElement && s.anchorNode.parentElement.closest && s.anchorNode.parentElement.closest('#ftchat'))) {
        selection = t.slice(0, 1500);
        showSelection();
      }
    });
  }
  function showSelection() {
    selBox.classList.toggle('on', !!selection);
    selBox.querySelector('span').textContent = selection ? `Selected: “${selection.slice(0, 140)}${selection.length > 140 ? '…' : ''}”` : '';
  }
  selBox.querySelector('button').addEventListener('click', () => { selection = ''; showSelection(); });

  // ---------------------------------------------------------------- markdown + math
  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  let katexState = 'none';
  function loadKatex() {
    if (katexState !== 'none') return;
    katexState = 'loading';
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = KATEX + 'katex.min.css';
    document.head.appendChild(l);
    const s = document.createElement('script');
    s.src = KATEX + 'katex.min.js';
    // re-draw the existing answers in place (rebuilding the list would cut off an answer that is still streaming)
    s.onload = () => { katexState = 'ready'; body.querySelectorAll('.ftc-msg.bot').forEach((el) => { if (el.__item) fillBot(el, el.__item); }); };
    s.onerror = () => { katexState = 'failed'; };
    document.head.appendChild(s);
  }

  function mathHtml(tex, display) {
    if (katexState === 'ready' && window.katex) {
      try { return window.katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: 'ignore', output: 'html' }); } catch { /* fall through */ }
    }
    return display ? `<pre><code>${esc(tex)}</code></pre>` : `<code>${esc(tex)}</code>`;
  }

  function slideLink(d, s) { return `<a class="slide" href="/page/lecture-${d}#s${d}-${s}" target="_top" title="Open slide ${d}.${s} in Lecture ${d}">${d}.${s}</a>`; }

  function inline(s, keep) {
    // s is already HTML-escaped; `keep` collects finished HTML pieces behind placeholders
    const put = (html) => `\u0001${keep.push(html) - 1}\u0002`;
    s = s.replace(/`([^`]+)`/g, (_, c) => put(`<code>${c}</code>`));
    // [Slide 3.22](3.22) or [slide 3.22](slide-3.22) -> link to that slide
    s = s.replace(/\[([^\]]+)\]\((?:slide[-\s]?)?([1-9])\.(\d{1,2})\)/gi, (_, t, d, n) => put(`<a class="slide" href="/page/lecture-${d}#s${d}-${n}" target="_top">${t}</a>`));
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => {
      const url = u.replace(/&amp;/g, '&');
      const internal = /^\/(page|raw)\//.test(url);
      const safe = /^(https?:\/\/|\/)/.test(url) ? url : '#';
      return put(`<a href="${esc(safe)}" ${internal ? 'target="_top"' : 'target="_blank" rel="noopener"'}>${t}</a>`);
    });
    s = s.replace(/\b(https?:\/\/[^\s<)]+[^\s<).,;:!?])/g, (u) => put(`<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\//, '').slice(0, 60)}</a>`));
    s = s.replace(/\b((?:[Ss]lides?|[Ff]olien?|S\.)\s+)((?:[1-9]\.\d{1,2})(?:(?:\s*(?:,|and|&amp;|–|-|to|bis|und|or)\s*)[1-9]\.\d{1,2})*)/g,
      (_, pre, list) => pre + put(list.replace(/([1-9])\.(\d{1,2})/g, (k, d, n) => slideLink(d, n))));
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>');
    s = s.replace(/(^|[^\w])_([^_\n]+)_(?!\w)/g, '$1<em>$2</em>');
    return s;
  }

  function md(src) {
    const keep = [];
    const put = (html) => `\u0001${keep.push(html) - 1}\u0002`;
    let s = String(src).replace(/\r/g, '');
    // fenced code
    s = s.replace(/```[\w-]*\n([\s\S]*?)(```|$)/g, (_, c) => `\n${put(`<pre><code>${esc(c.replace(/\n$/, ''))}</code></pre>`)}\n`);
    // display math, then inline math
    s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => `\n${put(mathHtml(t.trim(), true))}\n`);
    s = s.replace(/\\\[([\s\S]+?)\\\]/g, (_, t) => `\n${put(mathHtml(t.trim(), true))}\n`);
    s = s.replace(/\\\(([\s\S]+?)\\\)/g, (_, t) => put(mathHtml(t.trim(), false)));
    s = s.replace(/(^|[^\\$\w])\$(?!\s)([^$\n]+?)(?<!\s)\$(?![\w$])/g, (_, pre, t) => pre + put(mathHtml(t, false)));
    s = esc(s);

    const lines = s.split('\n');
    const out = [];
    let i = 0;
    const isTableSep = (l) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
    const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => inline(c.trim(), keep));
    while (i < lines.length) {
      const l = lines[i];
      if (!l.trim()) { i++; continue; }
      let m;
      if (/^\u0001\d+\u0002$/.test(l.trim())) { out.push(l.trim()); i++; continue; }
      if ((m = l.match(/^(#{1,4})\s+(.*)$/))) { out.push(`<h${m[1].length}>${inline(m[2], keep)}</h${m[1].length}>`); i++; continue; }
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
      if (/^\s*\|.*\|/.test(l) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        const head = cells(l);
        i += 2;
        const rows = [];
        while (i < lines.length && /^\s*\|.*\|?\s*$/.test(lines[i]) && lines[i].trim()) { rows.push(cells(lines[i])); i++; }
        out.push(`<table><thead><tr>${head.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
        continue;
      }
      if (/^\s*&gt;\s?/.test(l)) {
        const q = [];
        while (i < lines.length && /^\s*&gt;\s?/.test(lines[i])) { q.push(lines[i].replace(/^\s*&gt;\s?/, '')); i++; }
        out.push(`<blockquote>${inline(q.join('<br>'), keep)}</blockquote>`);
        continue;
      }
      if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) {
        const ordered = /^\s*\d+[.)]\s+/.test(l);
        const lis = [];
        while (i < lines.length && (/^\s*([-*+]|\d+[.)])\s+/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && lis.length))) {
          const ln = lines[i];
          const mm = ln.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
          if (mm) {
            const lvl = Math.min(3, 1 + Math.floor(mm[1].replace(/\t/g, '    ').length / 2));
            lis.push(`<li${lvl > 1 ? ` class="l${lvl}"` : ''}>${inline(mm[3], keep)}</li>`);
          } else if (lis.length) {
            lis[lis.length - 1] = lis[lis.length - 1].replace(/<\/li>$/, ` ${inline(ln.trim(), keep)}</li>`);
          }
          i++;
        }
        out.push(ordered ? `<ol>${lis.join('')}</ol>` : `<ul>${lis.join('')}</ul>`);
        continue;
      }
      const para = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|\s*([-*+]|\d+[.)])\s+|\s*&gt;|\s*\|.*\|)/.test(lines[i]) && !/^\u0001\d+\u0002$/.test(lines[i].trim())) { para.push(lines[i]); i++; }
      if (para.length) out.push(`<p>${inline(para.join('<br>'), keep)}</p>`);
      else { out.push(`<p>${inline(lines[i], keep)}</p>`); i++; }
    }
    let html = out.join('\n');
    for (let k = 0; k < 3 && /\u0001\d+\u0002/.test(html); k++) html = html.replace(/\u0001(\d+)\u0002/g, (_, n) => keep[+n]);
    return html;
  }

  // ---------------------------------------------------------------- rendering
  const SUGGEST = {
    lectures: ['Explain the slide I am looking at in simple words', 'What are the key equations on this slide and where do they come from?', 'Give me an exam-style question on this part and check my answer'],
    exercises: ['Explain the task I am on step by step, with the professor’s method', 'Which slides do I need for this exercise?', 'Check my result for this task'],
    newexercises: ['Explain the task I am on step by step, with the professor’s method', 'Which slides do I need for this exercise?', 'Check my result for this task'],
    dashboard: ['Summarize Lecture 3 (plane waves at interfaces) in 10 bullet points', 'What is the difference between TE and TM modes?', 'Make me a study plan for the exam with the most important slides'],
    other: ['Explain what this page is about', 'Explain the part I am looking at', 'Which slides of the professor belong to this topic?'],
  };

  const SUGGEST_SEARCH = {
    lectures: ['More about the slide I am on', 'Brewster angle', 'skin depth of a good conductor'],
    exercises: ['Slides for the part I am looking at', 'cut-off frequency TE10', 'array factor of a linear array'],
    newexercises: ['Slides for the part I am looking at', 'reflection coefficient normal incidence', 'Poynting vector time average'],
    dashboard: ['Brewster angle', 'cut-off frequency of the TE10 mode', 'directivity of a Hertzian dipole'],
    other: ['Slides for the part I am looking at', 'plane wave impedance', 'boundary conditions at an interface'],
  };

  function renderEmpty() {
    const meta = pageMeta();
    if (effMode() === 'cc') {
      const list = SUGGEST[meta.category] || SUGGEST.other;
      body.innerHTML = `<div class="ftc-empty"><h4>Ask Claude about the slides</h4>
        <p>Claude answers <b>only from the professor’s slides</b>: the hub finds the slides that match your question (and the slide you are on or the text you select), and Claude explains with exactly those — it cites every slide it uses.
        It runs on your Claude plan through Claude Code on this PC: no extra cost. An answer takes about 10–30 seconds.</p>
        <div class="ftc-sugg">${list.map((t) => `<button type="button">${esc(t)}</button>`).join('')}</div></div>`;
      body.querySelectorAll('.ftc-sugg button').forEach((b) => b.addEventListener('click', () => { input.value = b.textContent; send(); }));
      return;
    }
    if (effMode() === 'search') {
      const list = SUGGEST_SEARCH[meta.category] || SUGGEST_SEARCH.other;
      const hint = mode === 'search' && ccStatus && !ccStatus.ok
        ? `<p style="font-size:12.5px;color:var(--c-ink3)">Want written answers too? Double-click <b>SETUP Claude answers (free with your Claude plan).bat</b> in the project folder (uses your Claude subscription — no extra cost). Status: ${esc(ccStatus.reason || '')}</p>` : '';
      body.innerHTML = `<div class="ftc-empty"><h4>Search the professor’s slides</h4>
        <p>Type a topic, a formula name or a question. You get the matching slides of all 8 lectures with their text and a link to open each one.
        I also look at what you are on: ask “this slide” or select text on the page, and I search for that. Free and offline.</p>${hint}
        <div class="ftc-sugg">${list.map((t) => `<button type="button">${esc(t)}</button>`).join('')}</div></div>`;
      body.querySelectorAll('.ftc-sugg button').forEach((b) => b.addEventListener('click', () => { input.value = b.textContent; send(); }));
      return;
    }
    const list = SUGGEST[meta.category] || SUGGEST.other;
    body.innerHTML = `<div class="ftc-empty"><h4>Ask about anything in the course</h4>
      <p>Answers come from the professor’s slides and exercise sheets first, then the hub’s notes and solutions, then Balanis / Collin — and the web when the course material doesn’t cover it. I can see which page and slide you’re on, and text you select.</p>
      <div class="ftc-sugg">${list.map((t) => `<button type="button">${esc(t)}</button>`).join('')}</div></div>`;
    body.querySelectorAll('.ftc-sugg button').forEach((b) => b.addEventListener('click', () => { input.value = b.textContent; send(); }));
  }

  function msgEl(item) {
    const el = document.createElement('div');
    el.className = `ftc-msg ${item.role}`;
    el.__item = item;
    if (item.role === 'user') {
      el.innerHTML = `<div class="ftc-bub"></div>${item.where ? `<div class="ftc-where" title="${esc(item.where)}">📍 ${esc(item.where)}</div>` : ''}`;
      el.querySelector('.ftc-bub').textContent = item.text;
    } else {
      el.innerHTML = '<div class="ftc-status"></div><details class="ftc-think" hidden><summary>Reasoning</summary><div></div></details><div class="ftc-bub"></div><div class="ftc-extra"></div>';
      fillBot(el, item);
    }
    return el;
  }

  function highlight(text, terms) {
    let h = esc(text);
    if (terms && terms.length) {
      const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
      h = h.replace(re, '<mark>$1</mark>');
    }
    return h;
  }

  function cardHtml(it, terms, focus) {
    const href = it.page || it.pdf;
    const tgt = it.page ? 'target="_top"' : 'target="_blank" rel="noopener"';
    const links = [it.page && `<a href="${esc(it.page)}" target="_top">Open slide</a>`, it.pdf && `<a href="${esc(it.pdf)}" target="_blank" rel="noopener">Original slide (PDF)</a>`].filter(Boolean).join('');
    return `<div class="ftc-card${focus ? ' focus' : ''}"><div class="t">${focus ? '📍 ' : ''}<a href="${esc(href || '#')}" ${tgt}>${esc(it.title)}</a></div>
      <div class="x">${highlight(it.excerpt, terms)}</div>${links ? `<div class="l">${links}</div>` : ''}</div>`;
  }

  function resultsHtml(r) {
    const parts = [`<div class="ftc-q">Searched the slides for <b>“${esc(r.query.slice(0, 120))}”</b>${r.from !== 'your question' ? ` — from ${esc(r.from)}` : ''}</div>`];
    if (r.focus && r.focus.length) {
      parts.push(`<h5>${r.focus.length > 1 ? 'The slides you asked about' : 'The slide you are on / asked about'}</h5>`);
      parts.push(r.focus.map((it) => cardHtml(it, r.terms, true)).join(''));
    }
    for (const g of r.groups || []) {
      parts.push(`<h5>${r.focus && r.focus.length ? 'Related slides' : esc(g.label)}</h5>`);
      g.items.forEach((it, i) => parts.push(i < 4 ? cardHtml(it, r.terms) : `<div class="ftc-hidden" hidden>${cardHtml(it, r.terms)}</div>`));
      if (g.items.length > 4) parts.push(`<button class="ftc-more" type="button">Show ${g.items.length - 4} more</button>`);
    }
    if (!(r.focus && r.focus.length) && !(r.groups && r.groups.length)) {
      parts.push('<p class="ftc-none">No slide matches. Try other words — the words the slides would use (e.g. “cut-off frequency”, “Snell”, “array factor”).</p>');
    }
    return `<div class="ftc-rs">${parts.join('')}</div>`;
  }

  function fillBot(el, item) {
    if (item.results) {
      el.querySelector('.ftc-bub').innerHTML = resultsHtml(item.results);
      const more = el.querySelector('.ftc-more');
      if (more) more.addEventListener('click', () => { el.querySelectorAll('.ftc-hidden').forEach((d) => { d.hidden = false; }); more.remove(); });
      el.querySelector('.ftc-think').hidden = true;
      el.querySelector('.ftc-extra').innerHTML = '';
      return;
    }
    el.querySelector('.ftc-bub').innerHTML = item.text ? md(item.text) : '';
    const th = el.querySelector('.ftc-think');
    if (item.thinking) { th.hidden = false; th.querySelector('div').textContent = item.thinking; } else th.hidden = true;
    const ex = el.querySelector('.ftc-extra');
    ex.innerHTML = '';
    if (item.sources && item.sources.length) {
      ex.innerHTML = `<div class="ftc-src"><b>${esc(item.sourcesLabel || 'Web sources')}</b>${item.sources.map((s) => {
        const internal = /^\/(page|raw)\//.test(s.url || '');
        return `<a href="${esc(s.url)}" ${internal ? 'target="_top"' : 'target="_blank" rel="noopener"'} title="${esc(s.url)}">${esc(s.title || s.url)}</a>`;
      }).join('')}</div>`;
    }
    if (item.error) {
      const d = document.createElement('div');
      d.className = 'ftc-err';
      d.textContent = item.error;
      if (item.errorCode === 'cc_unavailable' || item.errorCode === 'cc_error') {
        const b = document.createElement('button');
        b.className = 'ftc-btn';
        b.type = 'button';
        b.textContent = 'Show the matching slides instead';
        b.addEventListener('click', () => { const q = item.question; if (q) { $('ftc-ai').checked = false; persist(); applyMode(); input.value = q; send(); } });
        d.appendChild(document.createElement('br'));
        d.appendChild(b);
      }
      if (item.errorCode === 'no_key' || item.errorCode === 'bad_key') {
        const b = document.createElement('button');
        b.className = 'ftc-btn pri';
        b.type = 'button';
        b.textContent = 'Add API key';
        b.addEventListener('click', openSettings);
        d.appendChild(document.createElement('br'));
        d.appendChild(b);
      }
      ex.appendChild(d);
    }
  }

  function renderAll() {
    if (!items.length) { renderEmpty(); return; }
    body.innerHTML = '';
    for (const it of items) body.appendChild(msgEl(it));
    body.scrollTop = body.scrollHeight;
  }

  // ---------------------------------------------------------------- sending
  function setBusy(on) {
    sendBtn.classList.toggle('stop', on);
    sendBtn.innerHTML = on ? I.stop : I.send;
    sendBtn.title = on ? 'Stop' : 'Send (Enter)';
  }

  async function searchSlides(text) {
    const ctx = gatherContext();
    const where = contextLabel(ctx) + (ctx.selection ? ' · with selection' : '');
    if (!items.length) body.innerHTML = '';
    const u = { role: 'user', text, where };
    const b = { role: 'bot', text: '' };
    items.push(u, b);
    body.appendChild(msgEl(u));
    const el = msgEl(b);
    body.appendChild(el);
    input.value = '';
    autosize();
    selection = '';
    showSelection();
    try {
      const r = await fetch('/api/chat/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: text, context: ctx }) });
      if (!r.ok) throw new Error(`The hub server answered ${r.status}. Restart it (STOP server.bat, then INSTALL).`);
      b.results = await r.json();
    } catch (err) {
      b.error = err.message || String(err);
    }
    fillBot(el, b);
    el.scrollIntoView({ block: 'start' });
    persist();
  }

  async function send() {
    if (busy) { busy.abort(); return; }
    const text = input.value.trim();
    if (!text) return;
    await checkMode(); // first question on a page: wait until we know whether Claude Code is ready
    if (effMode() === 'search') return searchSlides(text);
    const endpoint = effMode() === 'cc' ? '/api/chat/cc' : '/api/chat';
    loadKatex();
    const ctx = gatherContext();
    const where = contextLabel(ctx) + (ctx.selection ? ' · with selection' : '');
    if (!items.length) body.innerHTML = '';
    const u = { role: 'user', text, where };
    const b = { role: 'bot', text: '', question: text };
    items.push(u, b);
    body.appendChild(msgEl(u));
    const el = msgEl(b);
    body.appendChild(el);
    body.scrollTop = body.scrollHeight;
    input.value = '';
    autosize();
    selection = '';
    showSelection();

    const status = el.querySelector('.ftc-status');
    const setStatus = (t) => { status.innerHTML = t ? `<span class="ftc-dot"></span><span>${esc(t)}</span>` : ''; };
    setStatus('Reading the page…');
    const ctrl = new AbortController();
    busy = ctrl;
    setBusy(true);

    let pending = false;
    const paint = () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        const atBottom = body.scrollHeight - body.scrollTop - body.clientHeight < 80;
        fillBot(el, b);
        if (atBottom) body.scrollTop = body.scrollHeight;
      });
    };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId, message: text, context: ctx, deep: $('ftc-deep').checked }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) throw new Error(`The hub server answered ${res.status}. Is it up to date? (restart it)`);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let k;
        while ((k = buf.indexOf('\n\n')) >= 0) {
          const chunk = buf.slice(0, k);
          buf = buf.slice(k + 2);
          const line = chunk.split('\n').find((x) => x.startsWith('data: '));
          if (!line) continue;
          let ev;
          try { ev = JSON.parse(line.slice(6)); } catch { continue; }
          if (ev.type === 'start') {
            conversationId = ev.conversationId;
            if (ev.restarted) b.text = '_(The earlier part of this chat was lost when the hub server restarted — I only see this question.)_\n\n';
          } else if (ev.type === 'status') setStatus(ev.text);
          else if (ev.type === 'thinking') { b.thinking = (b.thinking || '') + ev.text; paint(); }
          else if (ev.type === 'text') { b.text += ev.text; setStatus(''); paint(); }
          else if (ev.type === 'sources') { b.sources = ev.items; b.sourcesLabel = ev.label; paint(); }
          else if (ev.type === 'error') { b.error = ev.message; b.errorCode = ev.code; paint(); }
          else if (ev.type === 'done') conversationId = ev.conversationId;
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') b.text += '\n\n_(stopped)_';
      else b.error = err.message || String(err);
    }
    busy = null;
    setBusy(false);
    setStatus('');
    if (!b.text && !b.error) b.error = 'No answer came back. Try again.';
    fillBot(el, b);
    body.scrollTop = body.scrollHeight;
    persist();
  }

  // ---------------------------------------------------------------- settings
  async function openSettings() {
    setPanel.hidden = false;
    setPanel.innerHTML = '<p>Loading…</p>';
    let st = {};
    try { st = await (await fetch('/api/chat/status', { cache: 'no-store' })).json(); } catch { st = { error: true }; }
    const k = st.knowledge || {};
    setPanel.innerHTML = `
      <h4>Study chat settings</h4>
      ${st.error ? '<p class="bad">The hub server did not answer. Restart it (STOP server.bat, then INSTALL or RUN once).</p>' : ''}
      ${st.sdk === false ? `<p class="bad">${esc(st.sdkError || 'Claude SDK missing — run npm install in the project folder.')}</p>` : ''}
      <p>The chat uses Claude (<code>${esc(st.model || '')}</code>) through your own Anthropic API key. Each question costs a few cents, billed to your Anthropic account.
      The key is stored only on this PC, in <code>data/chat-settings.json</code>.</p>
      <p>Status: ${st.hasKey ? `<b class="ok">key saved${st.keyFromEnv ? ' (from the ANTHROPIC_API_KEY environment variable)' : ''}</b>` : '<b class="bad">no key yet</b>'}</p>
      ${st.keyFromEnv ? '' : `<input id="ftc-key" type="password" autocomplete="off" spellcheck="false" placeholder="sk-ant-…">
      <div class="row"><button class="ftc-btn pri" id="ftc-save" type="button">Save key</button>${st.hasKey ? '<button class="ftc-btn" id="ftc-del" type="button">Remove key</button>' : ''}<button class="ftc-btn" id="ftc-back" type="button">Back to chat</button></div>
      <p id="ftc-msg"></p>`}
      <p>Get a key: sign in at <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">console.anthropic.com → API keys</a>, create a key, add some credit under Billing, then paste it above.</p>
      <h4 style="margin-top:14px">What the chat knows (offline)</h4>
      <ul><li>${k.slides || 0} professor slides (with the lecture-page transcriptions)</li><li>${k.sheets || 0} exercise-sheet pages</li><li>${k.hub || 0} passages from the hub’s notes, solutions and guides</li><li>${k.books || 0} passages from Balanis and Collin</li><li>+ web search and web pages when needed</li></ul>`;
    const save = setPanel.querySelector('#ftc-save');
    const msg = setPanel.querySelector('#ftc-msg');
    const post = async (key) => {
      const r = await fetch('/api/chat/key', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || `error ${r.status}`);
      return j;
    };
    if (save) save.addEventListener('click', async () => {
      const key = setPanel.querySelector('#ftc-key').value.trim();
      if (!key) { msg.textContent = 'Paste the key first.'; return; }
      try { await post(key); msg.innerHTML = '<span class="ok">Saved. You can ask now.</span>'; setTimeout(closeSettings, 700); } catch (e) { msg.innerHTML = `<span class="bad">${esc(e.message)}</span>`; }
    });
    const del = setPanel.querySelector('#ftc-del');
    if (del) del.addEventListener('click', async () => { try { await post(''); openSettings(); } catch (e) { msg.textContent = e.message; } });
    const back = setPanel.querySelector('#ftc-back');
    if (back) back.addEventListener('click', closeSettings);
  }
  function closeSettings() { setPanel.hidden = true; input.focus(); }

  // ---------------------------------------------------------------- open / close
  function open() {
    if (window.Coach && Coach.isOpen && Coach.isOpen()) Coach.close();
    win.hidden = false;
    fab.classList.add('on');
    checkMode();
    refreshContextChip();
    trackSelection(targetDoc());
    if (!body.childElementCount) renderAll();
    setTimeout(() => input.focus(), 150); // after the A key is released, so it is not typed into the box
  }
  function close() {
    win.hidden = true;
    fab.classList.remove('on');
  }
  function toggle() { if (win.hidden) open(); else close(); }

  fab.addEventListener('click', toggle);
  $('ftc-x').addEventListener('click', close);
  $('ftc-gear').addEventListener('click', () => (setPanel.hidden ? openSettings() : closeSettings()));
  $('ftc-new').addEventListener('click', () => {
    if (busy) busy.abort();
    conversationId = null;
    items = [];
    persist();
    renderEmpty();
    refreshContextChip();
    input.focus();
  });
  $('ftc-deep').addEventListener('change', persist);
  $('ftc-ai').addEventListener('change', () => { persist(); applyMode(); });
  sendBtn.addEventListener('click', send);
  function autosize() { input.style.height = 'auto'; input.style.height = Math.min(160, input.scrollHeight) + 'px'; }
  input.addEventListener('input', autosize);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
  });
  input.addEventListener('focus', refreshContextChip);

  // keyboard: A opens / closes the chat (also when the focus is inside the viewer's page)
  function onKey(e) {
    const t = e.target;
    const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'a' || e.key === 'A') { e.preventDefault(); toggle(); }
    else if (e.key === 'Escape' && !win.hidden) close();
  }
  document.addEventListener('keydown', onKey);
  const frame = document.getElementById('frame');
  if (frame) {
    const hook = () => {
      try {
        const w = frame.contentWindow;
        if (!w || w.__ftcHooked || !frame.contentDocument || frame.contentDocument.URL === 'about:blank') return;
        w.__ftcHooked = true;
        w.addEventListener('keydown', onKey);
        trackSelection(frame.contentDocument);
        w.addEventListener('scroll', () => { if (!win.hidden) { clearTimeout(frame.__ftcT); frame.__ftcT = setTimeout(refreshContextChip, 200); } }, { passive: true });
      } catch { /* not same-origin */ }
    };
    frame.addEventListener('load', hook);
    hook(); // the page may already have loaded before this script ran
  } else {
    trackSelection(document);
    window.addEventListener('scroll', () => { if (!win.hidden) { clearTimeout(window.__ftcT); window.__ftcT = setTimeout(refreshContextChip, 200); } }, { passive: true });
  }

  window.FTChat = { open, close, toggle, isOpen: () => !win.hidden, ask(text) { open(); input.value = text; send(); } };
})();
