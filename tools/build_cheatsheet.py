"""Build the "Cheat Sheet" section (menu "Cheat sheet"): one start page + one page per lecture, and the PDFs.

Content lives in tools/cheatsheet/ (start.py = overview / exam analysis / exam-hall guide, ch<n>.py = one lecture).
Every topic card follows the A–L scheme: simple explanation, definition, main concept, key points, example, visual,
memory hook, exam question, perfect answer, common mistake, professor's trick.

Writes  pages/cheatsheet_<n>_*.html            (catalog category "cheatsheet", written to catalog.json first)
        public/cheatsheet/FTO-cheat-sheet-<n>.pdf  (one per page)  and  public/cheatsheet/FTO-Master-Cheat-Sheet.pdf
On screen the answers are folded away (active recall); the PDFs print everything unfolded.

usage: python tools/build_cheatsheet.py          (pages + PDFs; the PDFs need node + playwright)
       python tools/build_cheatsheet.py --no-pdf
Afterwards run:  python tools/fix_notation.py"""
import html, importlib.util, json, os, re, subprocess, sys
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mulstar import star_html  # noqa: E402  (multiplication as *)
from stackfrac import stack_html  # noqa: E402  (stacked fractions)

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'tools' / 'cheatsheet'
PDF_DIR = ROOT / 'public' / 'cheatsheet'
CATEGORY = {'id': 'cheatsheet', 'name': 'Cheat Sheet (exam master)',
            'blurb': 'Exam master cheat sheet: syllabus map, the professor’s question patterns, exam-hall guide, and one revision sheet per lecture — every topic explained simply, defined exactly, with memory hooks, exam questions, traps and rapid-fire recall. Download as PDF.'}
MASTER_PDF = 'FTO-Master-Cheat-Sheet.pdf'

E = html.escape


def load(name):
    spec = importlib.util.spec_from_file_location(name, SRC / f'{name}.py')
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.PAGE


CSS = r"""
:root{--paper:#fbfaf6;--ink:#1d2433;--ink2:#4a5468;--line:#d9dde6;--acc:#2f5597;--acc2:#0f7b6c;--warn:#a2401a;--warnbg:#fff1e8;--okbg:#eaf6f2;--qbg:#eef3fc;--card:#ffffff;--hl:#fff6cc;
  --mono:"JetBrains Mono","Cascadia Code",Consolas,Menlo,monospace;--sans:"Inter","Segoe UI",system-ui,-apple-system,sans-serif;--serif:Georgia,"Times New Roman",serif}
*{box-sizing:border-box}
html{background:var(--paper)}
body{margin:0 auto;max-width:1060px;padding:26px 22px 60px;font:15px/1.6 var(--sans);color:var(--ink);background:var(--paper)}
h1{font:700 30px/1.2 var(--serif);margin:6px 0 8px}
h2{font:700 21px/1.3 var(--serif);margin:34px 0 10px;padding-top:8px;border-top:2px solid var(--ink)}
h3{font:700 17px/1.35 var(--sans);margin:0}
h4{font:700 14px/1.4 var(--sans);margin:14px 0 4px}
a{color:var(--acc)}
code,.m{font-family:var(--mono);font-size:.92em}
.kick{font:600 12px/1.4 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--acc2)}
.lede{color:var(--ink2);font-size:15.5px;margin:4px 0 12px}
.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0 6px}
.btn{display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:9px;border:1px solid var(--acc);background:var(--acc);color:#fff;text-decoration:none;font:600 13px/1 var(--sans);cursor:pointer}
.btn.ghost{background:transparent;color:var(--acc)}
.legend{font-size:12.5px;color:var(--ink2)}
.toc{display:flex;flex-wrap:wrap;gap:6px 14px;font:12.5px/1.5 var(--mono);margin:10px 0 4px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:#fff}
.toc a{text-decoration:none}
.note{background:var(--qbg);border-left:4px solid var(--acc);padding:10px 14px;border-radius:0 8px 8px 0;margin:10px 0}
.warn{background:var(--warnbg);border-left:4px solid var(--warn);padding:10px 14px;border-radius:0 8px 8px 0;margin:10px 0}
.ok{background:var(--okbg);border-left:4px solid var(--acc2);padding:10px 14px;border-radius:0 8px 8px 0;margin:10px 0}
.src{display:inline-block;font:600 10.5px/1 var(--mono);padding:3px 6px;border-radius:5px;background:#e8ecf4;color:var(--acc);vertical-align:1px;margin-left:4px;white-space:nowrap}
.src.official{background:#e3f3ee;color:var(--acc2)}.src.practice{background:#f6ecdf;color:#8a4b12}.src.bg{background:#f3e6f3;color:#7a2f7a}
table.t{border-collapse:collapse;width:100%;margin:8px 0 14px;font-size:14px;background:#fff}
table.t th,table.t td{border:1px solid var(--line);padding:6px 9px;vertical-align:top;text-align:left}
table.t th{background:#eef1f7;font-weight:700}
.tw{overflow-x:auto}
.eq{font-family:var(--mono);background:#fff;border:1px solid var(--line);border-left:4px solid var(--acc);border-radius:6px;padding:7px 11px;margin:6px 0;font-size:13.5px;overflow-x:auto}
/* topic card */
.topic{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px;margin:16px 0;break-inside:avoid-page}
.topic-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px 12px;margin-bottom:6px}
.topic-h .no{font:700 12px/1 var(--mono);color:#fff;background:var(--ink);border-radius:6px;padding:5px 7px}
.topic-h .slides{font:12px var(--mono);color:var(--ink2)}
.track{margin-left:auto;display:flex;gap:6px}
.track button{font:600 11.5px var(--sans);border:1px solid var(--line);background:#fff;border-radius:7px;padding:4px 8px;cursor:pointer;color:var(--ink2)}
.track button.on.ok{background:var(--okbg);border-color:var(--acc2);color:var(--acc2)}
.track button.on.weak{background:var(--warnbg);border-color:var(--warn);color:var(--warn)}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px}
.blk{margin:0}
.blk>.lab{display:inline-block;font:700 10.5px/1 var(--mono);letter-spacing:.05em;text-transform:uppercase;color:#fff;background:var(--acc);border-radius:5px;padding:4px 6px;margin-bottom:4px}
.blk.simple>.lab{background:#0f7b6c}.blk.defn>.lab{background:#1d2433}.blk.mem>.lab{background:#8e44ad}.blk.mist>.lab{background:var(--warn)}.blk.trick>.lab{background:#c0392b}.blk.qa>.lab{background:#2f5597}.blk.ex>.lab{background:#b8860b}.blk.vis>.lab{background:#5d6d7e}
.blk p{margin:2px 0 6px}.blk ul{margin:2px 0 6px;padding-left:20px}
.blk.full{grid-column:1/-1}
.defn .d{font-family:var(--serif);font-size:15.5px;background:#f4f6fa;border-radius:6px;padding:6px 10px}
.mem .d{background:#f6effa;border-radius:6px;padding:6px 10px;font-weight:600}
details.ans{margin:6px 0;border:1px dashed var(--acc);border-radius:8px;padding:6px 10px;background:#fbfcff}
details.ans>summary{cursor:pointer;font:600 13px var(--sans);color:var(--acc)}
details.ans[open]>summary{margin-bottom:4px}
/* visuals */
.flow{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0}
.flow .n{border:2px solid var(--ink);border-radius:9px;padding:5px 9px;background:#fff;font-size:13px;font-weight:600}
.flow .n.a{border-color:var(--acc);color:var(--acc)}.flow .n.g{border-color:var(--acc2);color:var(--acc2)}.flow .n.r{border-color:var(--warn);color:var(--warn)}
.flow .ar{font-weight:700;color:var(--ink2)}
.mind{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:10px 0}
.mind .hub{grid-column:1/-1;text-align:center;font:700 16px var(--serif);border:3px solid var(--ink);border-radius:999px;padding:8px;background:#fff}
.mind .br{border:1px solid var(--line);border-top:4px solid var(--acc);border-radius:10px;padding:8px 10px;background:#fff;font-size:13.5px}
.mind .br b{display:block;margin-bottom:2px}
.mind .br:nth-child(3n){border-top-color:var(--acc2)}.mind .br:nth-child(3n+1){border-top-color:#8e44ad}
.daily{background:#fff;border:2px solid var(--ink);border-radius:14px;padding:14px 18px;margin:18px 0}
.daily h3{margin-bottom:6px}
.cols{columns:2;column-gap:26px}.cols>*{break-inside:avoid}
.rf li{margin:4px 0}
.sched{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:8px 0}
.sched label{border:1px solid var(--line);border-radius:8px;padding:6px;text-align:center;background:#fff;font-size:12.5px;cursor:pointer}
.sched input{margin-right:4px}
footer{margin-top:34px;font-size:12.5px;color:var(--ink2);border-top:1px solid var(--line);padding-top:10px}
@media (max-width:760px){.grid{grid-template-columns:1fr}.cols{columns:1}.sched{grid-template-columns:repeat(3,1fr)}h1{font-size:25px}.track{margin-left:0}}
@media print{body{max-width:none;padding:0 4mm;font-size:11.5px}.bar,.track,.sched,.noprint{display:none!important}
  .topic{break-inside:avoid-page;border-color:#bbb}h2{break-after:avoid}details.ans>summary{display:none}details.ans{border:none;padding:0;background:none}
  a{color:var(--ink);text-decoration:none}.toc{display:none}}
@page{size:A4;margin:12mm 11mm 14mm}
"""

JS = r"""
(function(){
  const KEY='cs.track.'+document.body.dataset.page;
  const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}};
  const save=(v)=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
  const st=load();
  document.querySelectorAll('.track').forEach((t)=>{
    const id=t.dataset.id;
    const paint=()=>t.querySelectorAll('button').forEach((b)=>b.classList.toggle('on',st[id]===b.dataset.v));
    t.querySelectorAll('button').forEach((b)=>b.addEventListener('click',()=>{st[id]=st[id]===b.dataset.v?undefined:b.dataset.v;save(st);paint();summary();}));
    paint();
  });
  document.querySelectorAll('.sched input').forEach((c)=>{c.checked=!!st['day'+c.value];c.addEventListener('change',()=>{st['day'+c.value]=c.checked;save(st);});});
  function summary(){const el=document.getElementById('trackSum');if(!el)return;const ids=[...document.querySelectorAll('.track')].map(t=>t.dataset.id);
    const ok=ids.filter(i=>st[i]==='ok').length,weak=ids.filter(i=>st[i]==='weak');
    el.innerHTML=`<b>${ok}/${ids.length}</b> topics mastered · <b>${weak.length}</b> marked weak`+(weak.length?' — revise first: '+weak.map(i=>{const h=document.querySelector(`[data-id="${i}"]`).closest('.topic').querySelector('h3').textContent;return `<a href="#${i}">${h}</a>`}).join(', '):'');}
  summary();
  const all=document.getElementById('openAll');
  if(all)all.addEventListener('click',()=>{const open=all.dataset.open!=='1';document.querySelectorAll('details.ans').forEach(d=>d.open=open);all.dataset.open=open?'1':'0';all.textContent=open?'Hide all answers':'Show all answers';});
  window.addEventListener('beforeprint',()=>document.querySelectorAll('details.ans').forEach(d=>d.open=true));
})();
"""


SUB = re.compile(r'(?<=[A-Za-zα-ωΑ-Ω0-9)′])_\{([^{}]*)\}|(?<=[A-Za-zα-ωΑ-Ω0-9)′])_([A-Za-z0-9α-ωΑ-Ω₀-₉]+(?:,[A-Za-z0-9]+)?)')
SUP = re.compile(r'\^\{([^{}]*)\}')


def notation(body):
    """k_z → k<sub>z</sub>, S_{av} → S<sub>av</sub>, e^{−jkz} → e<sup>−jkz</sup> — in text only, never inside tags."""
    parts = re.split(r'(<[^>]+>)', body)
    in_code = False
    for i, t in enumerate(parts):
        if t.startswith('<'):
            low = t.lower()
            if low.startswith(('<style', '<script')): in_code = True
            elif low.startswith(('</style', '</script')): in_code = False
            continue
        if in_code or not t:
            continue
        t = SUB.sub(lambda m: f'<sub>{m.group(1) if m.group(1) is not None else m.group(2)}</sub>', t)
        t = SUP.sub(r'<sup>\1</sup>', t)
        parts[i] = t
    return ''.join(parts)


def src_tag(kind, text):
    return f'<span class="src {kind}">{text}</span>'


def topic_html(t, idx, chap):
    tid = f't{chap}-{idx}'
    pts = ''.join(f'<li>{k}</li>' for k in t['keys'])
    vis = f'<div class="blk vis full"><span class="lab">G · Visual memory</span>{t["visual"]}</div>' if t.get('visual') else ''
    return f'''<section class="topic" id="{tid}">
<div class="topic-h"><span class="no">{chap}.{idx}</span><h3>{t["name"]}</h3><span class="slides">{t.get("slides", "")}</span>
<div class="track noprint" data-id="{tid}"><button type="button" data-v="ok" class="ok">✓ mastered</button><button type="button" data-v="weak" class="weak">⚑ weak — revise</button></div></div>
<div class="grid">
<div class="blk simple"><span class="lab">B · In simple words</span><p>{t["simple"]}</p></div>
<div class="blk defn"><span class="lab">C · Exam definition</span><div class="d">{t["definition"]}</div></div>
<div class="blk"><span class="lab">D · Main concept — why it matters</span><p>{t["concept"]}</p></div>
<div class="blk"><span class="lab">E · Key points to memorise</span><ul>{pts}</ul></div>
<div class="blk ex"><span class="lab">F · Real-world example</span><p>{t["example"]}</p></div>
<div class="blk mem"><span class="lab">H · Memory hook</span><div class="d">{t["memory"]}</div></div>
{vis}
<div class="blk qa full"><span class="lab">I · Exam question {src_tag("practice", "practice")}</span><p>{t["q"]}</p>
<details class="ans"><summary>J · Show the perfect answer</summary>{t["a"]}</details></div>
<div class="blk mist"><span class="lab">K · Common mistake</span><p>{t["mistake"]}</p></div>
<div class="blk trick"><span class="lab">L · Professor’s trick</span><p>{t["trick"]}</p></div>
</div></section>'''


def chapter_body(P):
    n = P['n']
    out = [f'<div class="kick">FTO cheat sheet · chapter {n} · {P["lecture_label"]}</div><h1>{P["title"]}</h1><p class="lede">{P["lede"]}</p>']
    out.append(download_bar(P))
    out.append(f'<div class="note"><b>Sources.</b> {P["sources"]} Formulas carry their slide number; {src_tag("official","official")} = from the professor’s slides or sheets, {src_tag("practice","practice")} = practice question written for this cheat sheet, {src_tag("bg","background")} = beyond the slides.</div>')
    out.append('<p class="legend noprint" id="trackSum"></p>')
    toc = ''.join(f'<a href="#t{n}-{i + 1}">{n}.{i + 1} {t["short"]}</a>' for i, t in enumerate(P['topics']))
    out.append(f'<nav class="toc">{toc}<a href="#map">Mind map</a><a href="#compare">Side by side</a><a href="#sheets">Professor’s tasks</a><a href="#daily">Daily sheet</a><a href="#rapid">Rapid fire</a></nav>')
    out.append(f'<h2 id="map">Mind map of the chapter</h2>{P["mindmap"]}')
    out.append('<h2>Topics (A–L)</h2>' + ''.join(topic_html(t, i + 1, n) for i, t in enumerate(P['topics'])))
    out.append(f'<h2 id="compare">Side by side — do not mix these up</h2>{P["compare"]}')
    out.append(f'<h2 id="sheets">How the professor asks this chapter</h2>{P["sheets"]}')
    d = P['daily']
    out.append(f'''<h2 id="daily">Daily revision sheet</h2><div class="daily"><div class="cols">
<div><h4>Essential definitions</h4><ul>{"".join(f"<li>{x}</li>" for x in d["defs"])}</ul></div>
<div><h4>Formulas (with slide)</h4>{"".join(f'<div class="eq">{x}</div>' for x in d["formulas"])}</div>
<div><h4>Must-remember facts</h4><ul>{"".join(f"<li>{x}</li>" for x in d["facts"])}</ul></div>
<div><h4>Exam traps</h4><ul>{"".join(f"<li>{x}</li>" for x in d["traps"])}</ul></div>
</div></div>''')
    rf = ''.join(f'<li>{q}<details class="ans"><summary>answer</summary>{a}</details></li>' for q, a in P['rapid'])
    out.append(f'<h2 id="rapid">Rapid fire — answer aloud, then check</h2><ol class="rf">{rf}</ol>')
    out.append(schedule_html())
    return '\n'.join(out)


def schedule_html():
    days = [1, 2, 4, 7, 14, 30]
    boxes = ''.join(f'<label><input type="checkbox" value="{d}">Day {d}</label>' for d in days)
    return f'<h2 class="noprint">Spaced repetition for this page</h2><p class="legend noprint">Tick each revision when done (saved in this browser). Day 1 learn · Day 2 first revision · Day 4 · Day 7 · Day 14 · Day 30 long-term test. Revise the topics marked ⚑ weak first.</p><div class="sched noprint">{boxes}</div>'


def download_bar(P):
    return (f'<div class="bar noprint"><a class="btn" href="/assets/cheatsheet/{P["pdf"]}" download>⤓ PDF of this page</a>'
            f'<a class="btn ghost" href="/assets/cheatsheet/{MASTER_PDF}" download>⤓ Complete cheat sheet (PDF)</a>'
            f'<button class="btn ghost" type="button" id="openAll">Show all answers</button>'
            + (f'<a class="btn ghost" href="/page/{P["lecture"]}" target="_top">Open Lecture {P["n"]} slides</a>' if P.get('lecture') else '') + '</div>')


def page_html(P, body):
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(P["doc_title"])}</title><style>{CSS}</style></head>
<body data-page="{P["slug"]}">
{body}
<footer>FTO master cheat sheet · built from the professor’s slides (Lectures 1–9, WS 2026/27) and exercise sheets. Practice questions are marked “practice”; nothing here is presented as a real past exam question.</footer>
<script>{JS}</script>
</body></html>
'''


def update_catalog(pages):
    path = ROOT / 'catalog.json'
    cat = json.loads(path.read_text(encoding='utf-8'))
    cats = [c for c in cat['categories'] if c['id'] != 'cheatsheet']
    idx = next((i + 1 for i, c in enumerate(cats) if c['id'] == 'newexercises'), 1)
    cats.insert(idx, CATEGORY)
    cat['categories'] = cats
    files = {P['file'] for P in pages}
    rest = [p for p in cat['pages'] if p['file'] not in files and p.get('category') != 'cheatsheet']
    at = max([i + 1 for i, p in enumerate(rest) if p['category'] in ('lectures', 'newexercises')] or [0])
    for k, P in enumerate(pages):
        rest.insert(at + k, {'file': P['file'], 'slug': P['slug'], 'category': 'cheatsheet', 'title': P['menu_title'],
                             'description': P['description'], 'tags': P['tags'], 'number': str(P['n'])})
    cat['pages'] = rest
    path.write_text(json.dumps(cat, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def main():
    start = load('start')
    chapters = [load(f'ch{n}') for n in range(1, 10) if (SRC / f'ch{n}.py').exists()]
    for P in chapters:
        P.setdefault('slug', f'cheat-sheet-{P["n"]}')
        P.setdefault('pdf', f'FTO-cheat-sheet-{P["n"]}.pdf')
        P.setdefault('doc_title', f'FTO Cheat Sheet {P["n"]} — {P["title"]}')
        P.setdefault('menu_title', f'Ch. {P["n"]} — {P["title"]}')
    start.setdefault('pdf', 'FTO-cheat-sheet-0-start.pdf')
    pages = [start] + chapters
    update_catalog(pages)
    (ROOT / 'pages').mkdir(exist_ok=True)
    for P in pages:
        body = start['body'](download_bar, src_tag, schedule_html) if P is start else chapter_body(P)
        (ROOT / 'pages' / P['file']).write_text(stack_html(star_html(page_html(P, notation(body)))), encoding='utf-8')
        print('built', P['file'])
    if '--no-pdf' not in sys.argv:
        PDF_DIR.mkdir(parents=True, exist_ok=True)
        job = {'pages': [{'file': str(ROOT / 'pages' / P['file']), 'pdf': str(PDF_DIR / P['pdf'])} for P in pages],
               'master': str(PDF_DIR / MASTER_PDF)}
        subprocess.run(['node', str(ROOT / 'tools' / 'cheatsheet' / 'print_pdf.js'), json.dumps(job)], check=True)
        from pypdf import PdfWriter, PdfReader            # one master PDF with a bookmark per page
        w = PdfWriter()
        for P in pages:
            start_page = len(w.pages)
            for pg in PdfReader(str(PDF_DIR / P['pdf'])).pages:
                w.add_page(pg)
            w.add_outline_item(P['menu_title'], start_page)
        with open(PDF_DIR / MASTER_PDF, 'wb') as f:
            w.write(f)
        print('pdf', MASTER_PDF, len(w.pages), 'pages')


if __name__ == '__main__':
    main()
