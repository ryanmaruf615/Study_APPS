"""Build the "Book" pages: one page per textbook chapter that matches the professor's slides.

Chapter content lives in tools/books/<name>.py (one module per chapter) with:
  META      file, slug, number (short label, e.g. 'P1'), title, description, tags, book, chapter, pages
  SECTIONS  [(book section, page, topic, [slide numbers], [exercise slugs], note)]   -> "Map to slides" tab
  NOTATION  [(book symbol / name, slide symbol / name, remark)]
  TOPICS    [{'h': title, 'b': html}]                                                -> "What the book adds"
  EXAMPLES / PROBLEMS  [{'id', 'page', 'title', 'slides', 'ex', 'q', 'steps': [(math, why)], 'r', 'note'?, 'beyond'?}]
  SKIPPED   [(item, reason)]
Book problems are restated in our own words (numbers kept); the solutions are our own, using the slide formulas.
The catalog entry is written BEFORE the page so a new page never lands under "Other".
usage: python tools/build_books.py            (builds every module listed in CHAPTERS)"""
import html, importlib.util, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOLS = os.path.join(ROOT, 'tools')
CSS = open(os.path.join(TOOLS, 'ex4style_css.html'), encoding='utf-8').read()
JS = open(os.path.join(TOOLS, 'ex4style_js.js'), encoding='utf-8').read()

# chapters in the order they appear in the menu
# Book chapters in the order of the professor's slides, grouped by the lectures that use them.
# The menu numbers them 1, 2, 3 … in this order and shows the group names as small headings.
GROUPS = [
    ('Lectures 1–3 · Maxwell’s equations, plane waves, reflection', ['pozar_ch1', 'collin_ch2', 'bw_ch1']),
    ('Lectures 4–5 · Waveguides', ['pozar_ch3', 'collin_ch3']),
    ('Lectures 6–7 · Antenna basics, parameters, matching', ['balanis_ch1', 'balanis_ch2', 'pozar_ch2']),
    ('Lecture 7 · Arrays, link budget, measurement', ['balanis_ch6', 'pozar_ch14', 'balanis_ch17']),
    ('Lecture 8 · Dipoles, ground plane, line sources, apertures, horns', ['balanis_ch4', 'balanis_ch7', 'balanis_ch12', 'balanis_ch13']),
]
CHAPTERS = [n for _, names in GROUPS for n in names]
GROUP_OF = {n: g for g, names in GROUPS for n in names}

CATEGORY = {'id': 'books', 'name': 'Book',
            'blurb': 'The textbooks the professor recommends (slide 1.3) — only the chapters that match the slides, with every related '
                     'example and problem solved step by step with the slide formulas.'}

EXTRA_CSS = """<style>
.bk-map td,.bk-map th{vertical-align:top}
.bk-map a,.bk-tags a{color:#7fd9c8;text-decoration:none;border-bottom:1px dotted #3c6e66}
.bk-item{background:linear-gradient(180deg,var(--panel),#13181f);border:1px solid var(--line);border-radius:14px;padding:16px 18px;margin:0 0 14px}
.bk-head{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:baseline;justify-content:space-between}
.bk-ref{font:600 12px 'Spline Sans Mono',monospace;color:#ffb347;letter-spacing:.03em}
.bk-tags{font:12px 'Spline Sans Mono',monospace;color:#8b97a7}
.bk-item h4{margin:6px 0 8px;font-size:17px}
.bk-q{color:#d6dee9;line-height:1.6}
.bk-beyond{margin-top:8px;font-size:13px;color:#f3dcae;background:#2a1d0c;border:1px solid #5a4318;border-radius:8px;padding:6px 10px}
.bk-st{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:4px 16px;padding:7px 4px;border-bottom:1px dashed #243040}
.bk-st:last-child{border-bottom:0}
.bk-st .m{font-family:'Spline Sans Mono',monospace;font-size:13.5px;color:#e8eef7;overflow-x:auto}
.bk-st .w{font-size:13.5px;color:#9fb0c8}
.bk-res{margin-top:10px;padding:8px 12px;border-radius:8px;border:1px solid #2f6f55;background:#10231b;color:#d8f3e6}
.bk-note{margin-top:8px;font-size:13.5px;color:#c9d6e6}
.bk-count{font:12px 'Spline Sans Mono',monospace;color:#8b97a7;margin:0 0 12px}
.bk-tools{display:flex;gap:8px;margin:0 0 12px;flex-wrap:wrap}
.bk-tools button{font:12px 'Spline Sans Mono',monospace;background:#13201e;color:var(--acc);border:1px solid #2a4a44;padding:6px 11px;border-radius:8px;cursor:pointer}
.bk-topic h3{margin:0 0 6px}
@media (max-width:760px){.bk-st{grid-template-columns:1fr}}
</style>"""

EXTRA_JS = """
document.querySelectorAll('.solbtn').forEach(b=>b.addEventListener('click',function(){const box=document.getElementById(this.dataset.t);const o=box.classList.toggle('open');this.innerHTML=o?'Hide solution &#9652;':'Show solution &#9662;';}));
(function(){const h=decodeURIComponent(location.hash.slice(1));const it=h&&document.getElementById(h);if(!it||!it.classList.contains('bk-item'))return;const pn=it.closest('.panel');const b=pn&&document.querySelector('nav.tabs button[data-tab="'+pn.id.replace('tab-','')+'"]');if(b)b.click();it.style.outline='2px solid var(--acc)';it.style.outlineOffset='3px';setTimeout(()=>it.scrollIntoView({block:'start'}),60);})();
document.querySelectorAll('[data-all]').forEach(b=>b.addEventListener('click',function(){const open=this.dataset.all==='open';this.closest('.panel').querySelectorAll('.solbox').forEach(x=>x.classList.toggle('open',open));this.closest('.panel').querySelectorAll('.solbtn').forEach(x=>x.innerHTML=open?'Hide solution &#9652;':'Show solution &#9662;');}));
"""

EX_TITLES = {'exercise-2': 'Ex 2', 'exercise-2-twisted': 'Ex 2 twisted', 'exercise-3': 'Ex 3', 'exercise-soil-interface': 'Ex 3b',
             'exercise-4': 'Ex 4', 'exercise-5': 'Ex 5', 'exercise-6': 'Ex 6', 'exercise-7': 'Ex 7', 'exercise-8': 'Ex 8', 'exercise-9': 'Ex 9',
             'exercise-10': 'Ex 10', 'exercise-11': 'Ex 11', 'exercise-12': 'Ex 12', 'exercise-13': 'Ex 13', 'exercise-14': 'Ex 14',
             'exercise-15': 'Ex 15', 'exercise-supplementary': 'Suppl. a–g', 'exercise-array-exam': 'Array exam'}


def slide_link(n):
    deck = n.split('.')[0]
    return f'<a href="/page/lecture-{deck}#s{n.replace(".", "-")}" target="_top">{n}</a>'


def ex_link(slug):
    return f'<a href="/page/{slug}" target="_top">{EX_TITLES.get(slug, slug)}</a>'


def tags(slides, exs):
    parts = []
    if slides:
        parts.append('slides ' + ', '.join(slide_link(s) for s in slides))
    if exs:
        parts.append(' · '.join(ex_link(e) for e in exs))
    return ' · '.join(parts)


SUP = re.compile(r'\^\{([^}]*)\}')
SUB = re.compile(r'(?<![<\w/])([A-Za-zα-ωΑ-Ωεμσφθ][₀-₉]?)_(\{[^}]*\}|[A-Za-z0-9θφ]+)')
INTSUB = re.compile(r'([∫∑Σ∏])_\{([^}]*)\}')  # integral/sum limits: ∫_{a}^{b}


def fmt(s):
    """e^{...} -> superscript, k_z / S_in / r_TM -> subscript (only in plain text, never inside tags)."""
    out = []
    for part in re.split(r'(<[^>]+>)', s or ''):
        if part.startswith('<'):
            out.append(part)
            continue
        part = INTSUB.sub(lambda m: m.group(1) + '<sub>' + m.group(2) + '</sub>', part)
        part = SUP.sub(lambda m: '<sup>' + m.group(1) + '</sup>', part)
        part = SUB.sub(lambda m: m.group(1) + '<sub>' + m.group(2).strip('{}') + '</sub>', part)
        out.append(part)
    return ''.join(out)


def item_html(kind, it, idx):
    sid = f'{kind}{idx}'
    it = dict(it, title=fmt(it['title']), q=fmt(it['q']), r=fmt(it['r']), note=fmt(it.get('note', '')), beyond=fmt(it.get('beyond', '')),
              steps=[(fmt(m), fmt(w)) for m, w in it['steps']])
    steps = ''.join(f'<div class="bk-st"><div class="m">{m}</div><div class="w">{w}</div></div>' for m, w in it['steps'])
    beyond = f'<div class="bk-beyond">&#9888; {it["beyond"]}</div>' if it.get('beyond') else ''
    note = f'<div class="bk-note">{it["note"]}</div>' if it.get('note') else ''
    return (f'<div class="bk-item" id="{kind}-{re.sub(r"[^0-9a-z]+", "-", it["id"].lower())}">'
            f'<div class="bk-head"><span class="bk-ref">{it["id"]} · p. {it["page"]}</span><span class="bk-tags">{tags(it.get("slides"), it.get("ex"))}</span></div>'
            f'<h4>{it["title"]}</h4><div class="bk-q">{it["q"]}</div>{beyond}'
            f'<button class="solbtn" data-t="sol-{sid}">Show solution &#9662;</button>'
            f'<div class="solbox" id="sol-{sid}">{steps}<div class="bk-res"><b>Result:</b> {it["r"]}</div>{note}</div></div>')


def build_page(m):
    M = m.META
    rows = ''.join(f'<tr><td>{fmt(sec)}</td><td>{pg}</td><td>{fmt(topic)}</td><td>{", ".join(slide_link(s) for s in sl) or "—"}</td>'
                   f'<td>{" · ".join(ex_link(e) for e in ex) or "—"}</td><td>{fmt(note)}</td></tr>' for sec, pg, topic, sl, ex, note in m.SECTIONS)
    notation = ''.join(f'<tr><td>{fmt(a)}</td><td>{fmt(b)}</td><td>{fmt(c)}</td></tr>' for a, b, c in m.NOTATION)
    topics = ''.join(f'<div class="card bk-topic"><h3>{fmt(t["h"])}</h3>{fmt(t["b"])}</div>' for t in m.TOPICS)
    exs = ''.join(item_html('ex', it, i) for i, it in enumerate(m.EXAMPLES))
    probs = ''.join(item_html('pr', it, i) for i, it in enumerate(m.PROBLEMS))
    skipped = ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in m.SKIPPED)
    tools = '<div class="bk-tools"><button data-all="open">Open all solutions</button><button data-all="close">Close all</button></div>'
    body = f"""<div class="wrap">
  <header class="hero">
    <p class="kicker">Book {m.SERIAL} of {len(CHAPTERS)} · {m.GROUP}</p>
    <p class="kicker">{M['book']} · {M['chapter']} · {M['pages']}</p>
    <h1>{M['title_html']}</h1>
    <p class="lede">{M['lede']}</p>
  </header>
  <div class="note" style="margin:0 0 16px">How to use this page: <b>Map to slides</b> shows which book sections belong to which slides and exercises.
  <b>Examples</b> and <b>Problems</b> contain every related item of the chapter — restated in our own words with the book’s numbers
  (page numbers are the printed book pages) and solved step by step with the professor’s slide formulas. Anything that needs more than the slides is marked &#9888;.</div>
  <nav class="tabs">
    <button data-tab="map" class="active">Map to slides</button>
    <button data-tab="topics">What the book adds</button>
    <button data-tab="ex">Examples ({len(m.EXAMPLES)})</button>
    <button data-tab="pr">Problems ({len(m.PROBLEMS)})</button>
    <button data-tab="skip">Not on the slides</button>
  </nav>
  <section class="panel show" id="tab-map"><div class="card">
    <h2>Book sections → professor’s slides → exercises</h2>
    <div class="tw"><table class="t bk-map"><tr><th>Section</th><th>Page</th><th>Topic</th><th>Slides</th><th>Exercises</th><th>Note</th></tr>{rows}</table></div>
    <h2 style="margin-top:20px">Notation: book ↔ slides</h2>
    <div class="tw"><table class="t"><tr><th>Book</th><th>Slides</th><th>Remark</th></tr>{notation}</table></div>
  </div></section>
  <section class="panel" id="tab-topics"><div class="grid" style="grid-template-columns:1fr">{topics}</div></section>
  <section class="panel" id="tab-ex">{(f'<p class="bk-count">{M.get("ex_intro", str(len(m.EXAMPLES)) + " worked examples of the chapter that match the slides.")}</p>' + tools + exs) if m.EXAMPLES else f'<div class="card"><p>{M.get("no_examples", "No matching worked examples in this chapter.")}</p></div>'}</section>
  <section class="panel" id="tab-pr">{(f'<p class="bk-count">{len(m.PROBLEMS)} end-of-chapter problems that match the slides or the exercises.</p>' + tools + probs) if m.PROBLEMS else f'<div class="card"><p>{M.get("no_problems", "No matching problems in this chapter.")}</p></div>'}</section>
  <section class="panel" id="tab-skip"><div class="card"><h2>Left out — not covered by the slides</h2>
    <div class="tw"><table class="t"><tr><th>Item</th><th>Why it is not included</th></tr>{skipped}</table></div></div></section>
  <footer>{M['book']} — {M['chapter']}. Problems restated in our own words; solutions use the professor’s slides (slide numbers linked).</footer>
</div>"""
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{html.escape(M['title'])}</title>
{CSS}
{EXTRA_CSS}
</head><body>
{body}
<script>
{JS}
{EXTRA_JS}
</script>
</body></html>"""


def load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(TOOLS, 'books', name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def update_catalog(mods):
    path = os.path.join(ROOT, 'catalog.json')
    cat = json.load(open(path, encoding='utf-8'))
    if not any(c['id'] == 'books' for c in cat['categories']):
        idx = next((i + 1 for i, c in enumerate(cat['categories']) if c['id'] == 'exercises'), len(cat['categories']))
        cat['categories'].insert(idx, CATEGORY)
    pages = [p for p in cat['pages'] if p['category'] != 'books']
    # book pages go right after the last exercise page, in CHAPTERS order
    at = max(i + 1 for i, p in enumerate(pages) if p['category'] == 'exercises')
    for k, m in enumerate(mods):
        M = m.META
        pages.insert(at + k, {'file': M['file'], 'slug': M['slug'], 'category': 'books', 'title': M['title'],
                              'description': M['description'], 'tags': M['tags'] + [M['number']], 'number': str(m.SERIAL),
                              'group': m.GROUP, 'code': M['number']})
    cat['pages'] = pages
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(cat, f, ensure_ascii=False, indent=2)
        f.write('\n')


def write_slide_index(mods):
    """public/lecture-books.js: for every slide, the book examples/problems that use it ("Practice from the books" boxes)."""
    idx = {}
    for m in mods:
        M = m.META
        author = M['title'].split(' Ch.')[0]
        for kind, items in (('ex', m.EXAMPLES), ('pr', m.PROBLEMS)):
            for it in items:
                anchor = f'{kind}-{re.sub(r"[^0-9a-z]+", "-", it["id"].lower())}'
                for sl in it.get('slides', []):
                    idx.setdefault(sl, []).append({'u': f'/page/{M["slug"]}#{anchor}', 'b': f'{author} {it["id"]}', 'n': M['number'],
                                                   't': it['title'], 'k': 'Example' if kind == 'ex' else 'Problem', 'x': 1 if it.get('beyond') else 0})
    key = lambda n: tuple(int(x) for x in n.split('.'))
    out = {k: idx[k] for k in sorted(idx, key=key)}
    with open(os.path.join(ROOT, 'public', 'lecture-books.js'), 'w', encoding='utf-8') as f:
        f.write('/* Generated by tools/build_books.py — book examples/problems per slide (shown as "Practice from the books" under each slide). */\n')
        f.write('window.LECTURE_BOOKS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('],"', '],\n"') + ';\n')
    return sum(len(v) for v in out.values()), len(out)


def main():
    mods = [load(n) for n in CHAPTERS]
    for k, (n, m) in enumerate(zip(CHAPTERS, mods)):
        m.SERIAL, m.GROUP = k + 1, GROUP_OF[n]
    update_catalog(mods)
    print('slide index: %d links on %d slides' % write_slide_index(mods))
    for m in mods:
        with open(os.path.join(ROOT, 'pages', m.META['file']), 'w', encoding='utf-8') as f:
            f.write(build_page(m))
        print('built', m.META['file'], f'({len(m.EXAMPLES)} examples, {len(m.PROBLEMS)} problems)')


if __name__ == '__main__':
    main()
