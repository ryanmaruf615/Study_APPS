"""One-off (2026-12-01): the professor's WS 2026/27 course has "Part 6 - Optical waveguides" as its 6th deck.
The hub's antenna decks move up by one so that Lecture 6 matches the professor's numbering:
    deck 6 (Antenna design 1) -> 7,   deck 7 (Antenna design 2) -> 8,   deck 8 (Dipoles, apertures) -> 9.
Slide numbers inside a deck do not change (6.45 -> 7.45, 8.31 -> 9.31).

This rewrites every reference in one pass (so nothing is shifted twice) and renames the files named after a deck:
    slide numbers in keys / prose / lists       '6.45'  data-s="6.45"  slides 6.38/7.2  Slides 8.14–8.16
    anchors and scene ids                       #s6-45   s6-45-hertzian-dipole   f8-27-aperture-figure
    page slugs and files                        lecture-6   lecture6_antenna_basics.html   tools/lectures/L6.html
    slide images and figures                    d6/6-05.webp   figs/d6/6-02-a.webp
    deck PDFs and chat-knowledge ids            slides/6.pdf   slide-6.45
    "Lecture 6", "Lectures 6–8", "Deck 7", "L8" labels

usage: python tools/remap_decks_6_8.py [--dry] [--leftovers]
  --leftovers  lists every remaining bare number 6.x / 7.x / 8.x with context, to check by hand."""
import os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHIFT = {'6': '7', '7': '8', '8': '9'}
D = '678'

# files that are history / third-party / copies and must stay as they are
SKIP_PREFIX = ('contex/', 'Folder/', 'public/vendor/', 'scripts/', 'slides_review/PROGRESS.md', 'data/knowledge/books.json',
               'tools/remap_', 'package-lock.json', 'pdfs/', 'slides/')
TEXT_EXT = ('.js', '.html', '.py', '.json', '.md', '.css')


def sh(d):
    return SHIFT[d]


NUM_LIST = rf'[1-8]\.\d{{1,2}}(?:\s*(?:,|/|and|&amp;|&|–|-|—|&ndash;|or|\+|to)\s*(?:[{D}]\.)?\d{{1,2}}\b(?!\.\d))*'
COMBINED = re.compile('|'.join([
    # a slide link and its text: #s8-27" target="_top">8.27<   (both parts shift together)
    rf'(?P<alink>#s)(?P<ad>[{D}])-(?P<an>\d{{1,2}})(?P<amid>"[^<>]*>)(?P=ad)\.(?P=an)(?=[<\s,–])',
    # anchors #s6-45 and scene ids s6-45-… / f8-27-… (also inside slide-figs keys like "s6-45")
    rf'(?P<sid>(?<![\w-])[sf])(?P<sd>[{D}])-(?P<sn>\d{{1,2}})(?![\d.])',
    rf'(?P<slug>\blecture-)(?P<gd>[{D}])\b',
    rf'(?P<file>\blecture)(?P<fd>[{D}])_',
    rf'(?P<lsrc>\bL)(?P<ld>[{D}])(?P<lext>\.html\b)',
    rf'(?P<img>\bd)(?P<id>[{D}])/(?P=id)-',
    rf'(?P<kid>\bslide-)(?P<kd>[{D}])\.(?=\d)',
    rf'(?P<pdf>\bslides/)(?P<pd>[{D}])\.pdf',
    rf'(?P<deckvar>\bdeck(?:\s*===?\s*|\s*:\s*|=)[\'"]?)(?P<dvd>[{D}])\b(?![.\d])',
    # quoted slide keys in data: s('6.45'  s: '6.45'  '6.45':  W['6.45']  data-s="6.45"  [ '6.45'  , "7.2"
    rf'''(?P<qpre>s\(['"]|s: ?['"]|^\s*['"]|W\[['"]|\bs=['"]|data-s=['"]|[\[,{{(]\s*['"])(?P<qd>[{D}])\.(?P<qn>\d{{1,2}})(?P<qq>['"])''',
    # the slide number badge inside a lecture card
    rf'(?P<badge>class="sl-n">)(?P<bd>[{D}])\.(?P<bn>\d{{1,2}})<',
    # prose: Slide 6.45 / slides 6.38/7.2 / Slides 8.14–8.16 / slide&nbsp;7.4 / Sl. 7.4 / Folie 6.5
    rf'(?P<prose>(?:[Ss]lides?|SLIDES?|[Ff]olien?)(?:\s|&nbsp;| )+|\b[Ss]l\.\s*)(?P<plist>{NUM_LIST})',
    # Lecture 6 / Lectures 6–8 / Lecture 7 and 8 / Deck 6 / Decks 6–8 / L6 badges
    rf'(?P<lec>\b(?:Lectures?|LECTURES?|Vorlesung|[Dd]ecks?|DECKS?)(?:\s|&nbsp;| )+)(?P<llist>[1-8](?:\s*(?:,|/|and|&amp;|&|–|-|—|&ndash;|or|\+|to)\s*[1-8])*)\b(?![.\d])',
    rf'(?P<lcode>(?<![\w#/.-])L)(?P<cd>[{D}])\b(?![.\d-])',
    # parenthesised slide numbers: (8.33–8.36)  (6.13–6.15)  (+ 8.14)  (8.14, 8.31)
    # (not a value in a formula such as π(6.48)(6.48): no letter, symbol or bracket right before the parenthesis)
    rf'(?P<par>(?<![\w);&π²λ*/·=])\((?:\+\s*)?)(?P<parlist>{NUM_LIST})(?=\))',
]), re.M)
SLIDES_IN_DECK = {'6': 48, '7': 44, '8': 41}

# extra rules for some files only
FIG = rf'|(?P<fig>\bFigs?\.(?:\s|&nbsp;)*)(?P<figlist>{NUM_LIST})'              # Fig. 8.27 / 8.28 = figure on slide 8.27
TD = rf'|(?P<td><td>)(?P<tdlist>{NUM_LIST})(?=</td>)'                               # the "Slides" column of a table
ANY = rf'|(?P<any>(?<![\d.\w])[{D}]\.\d{{1,2}}(?![\d]))'                        # every n.m in the file is a slide
EXTRA = [
    (re.compile(r'^public/lecture-viz-antenna\.js$'), ANY),
    (re.compile(r'^(pages|tools/official)/exercise_antenna_array_exam\.html$'), TD),
    (re.compile(r'^(public/(?!lecture-books)|README\.md|tools/lectures/|pages/lecture)'), FIG),
]


def shift_numbers_in_list(s):
    # in "6.38/7.2" or "8.14–16" shift each deck number; a bare "16" after a dash keeps its value
    return re.sub(rf'\b([{D}])\.(\d{{1,2}})\b', lambda k: shift_slide(k.group(1), k.group(2), k.group(0)), s)


def shift_slide(d, n, original):
    return f'{sh(d)}.{n}' if int(n) <= SLIDES_IN_DECK[d] else original


def shift_lecture_list(s):
    return re.sub(rf'\b([{D}])\b', lambda k: sh(k.group(1)), s)


def rep(m, counter):
    g = m.groupdict()
    counter[0] += 1
    if g.get('alink'):
        d = sh(g['ad'])
        return f"#s{d}-{g['an']}{g['amid']}{d}.{g['an']}"
    if g['sid']:
        return f"{g['sid']}{sh(g['sd'])}-{g['sn']}"
    if g['slug']:
        return f"{g['slug']}{sh(g['gd'])}"
    if g['file']:
        return f"{g['file']}{sh(g['fd'])}_"
    if g['lsrc']:
        return f"{g['lsrc']}{sh(g['ld'])}{g['lext']}"
    if g['img']:
        d = sh(g['id'])
        return f"d{d}/{d}-"
    if g['kid']:
        return f"{g['kid']}{sh(g['kd'])}."
    if g['pdf']:
        return f"{g['pdf']}{sh(g['pd'])}.pdf"
    if g['deckvar']:
        return f"{g['deckvar']}{sh(g['dvd'])}"
    if g['qpre']:
        return f"{g['qpre']}{sh(g['qd'])}.{g['qn']}{g['qq']}"
    if g['badge']:
        return f"{g['badge']}{sh(g['bd'])}.{g['bn']}<"
    if g['prose']:
        return g['prose'] + shift_numbers_in_list(g['plist'])
    if g['lec']:
        return g['lec'] + shift_lecture_list(g['llist'])
    if g['lcode']:
        return f"L{sh(g['cd'])}"
    if g.get('par'):
        return g['par'] + shift_numbers_in_list(g['parlist'])
    if g.get('fig'):
        return g['fig'] + shift_numbers_in_list(g['figlist'])
    if g.get('td'):
        return g['td'] + shift_numbers_in_list(g['tdlist'])
    if g.get('any'):
        return shift_numbers_in_list(g['any'])
    counter[0] -= 1
    return m.group(0)


def tracked_files():
    out = subprocess.check_output(['git', 'ls-files'], cwd=ROOT, text=True).splitlines()
    return [f for f in out if f.endswith(TEXT_EXT) and not f.startswith(SKIP_PREFIX)]


# whole files of a moved deck (its lecture source / page / notes): there every bare n.m with n = that deck is a slide number
OWN = re.compile(r'^(?:tools/lectures/L(\d)\.html|pages/lecture(\d)_.*\.html|slides_review/notes/deck(\d)\.md)$')


def own_deck(rel, dry):
    m = OWN.match(rel)
    if not m:
        return None
    n = next(g for g in m.groups() if g)
    old = n if dry else str(int(n) - 1)     # after the rename the file already carries the new number
    return old if old in SHIFT else None


def rename_files(dry):
    """git mv everything named after deck 8, then 7, then 6 (so no name is taken twice)."""
    moves = []
    files = subprocess.check_output(['git', 'ls-files'], cwd=ROOT, text=True).splitlines()
    pats = [
        (r'^public/slides/d{d}/{d}-', 'public/slides/d{e}/{e}-'),
        (r'^public/slides/figs/d{d}/{d}-', 'public/slides/figs/d{e}/{e}-'),
        (r'^tools/lectures/L{d}\.html$', 'tools/lectures/L{e}.html'),
        (r'^pages/lecture{d}_', 'pages/lecture{e}_'),
        (r'^slides/{d}\.pdf$', 'slides/{e}.pdf'),
        (r'^slides_review/notes/deck{d}\.md$', 'slides_review/notes/deck{e}.md'),
        (r'^public/v3d/scenes/([sf]){d}-', r'public/v3d/scenes/\g<1>{e}-'),
    ]
    for d in '876':
        e = sh(d)
        for f in files:
            for p, r in pats:
                if re.search(p.format(d=d), f):
                    moves.append((f, re.sub(p.format(d=d), r.format(e=e), f)))
                    break
    for a, b in moves:
        if not dry:
            os.makedirs(os.path.join(ROOT, os.path.dirname(b)), exist_ok=True)
            subprocess.check_call(['git', 'mv', a, b], cwd=ROOT)
    print(f'files renamed: {len(moves)}')
    return dict(moves)


def main(dry, leftovers):
    rename_files(dry)
    total = 0
    left = []
    kinds = {}
    for rel in tracked_files():
        full = os.path.join(ROOT, rel)
        if not os.path.exists(full):
            continue
        s = open(full, encoding='utf-8').read()
        counter = [0]
        spans = []
        old = own_deck(rel, dry)
        pat = COMBINED.pattern + ''.join(x for r, x in EXTRA if r.match(rel))
        if old:
            pat += rf'|(?P<own>(?<![\d.\w]){old}\.\d{{1,2}}(?![\d]))'
        rx = re.compile(pat, re.M)

        def one(m):
            g = m.groupdict()
            kind = next(k for k in ('alink', 'sid', 'slug', 'file', 'lsrc', 'img', 'kid', 'pdf', 'deckvar', 'qpre', 'badge', 'prose', 'lec', 'lcode', 'par', 'fig', 'td', 'any', 'own') if g.get(k))
            if kind == 'own':
                counter[0] += 1
                new = f'{sh(old)}{m.group(0)[1:]}'
            else:
                new = rep(m, counter)
            if new != m.group(0):
                spans.append(m.span())
                kinds.setdefault(kind, []).append(f'{m.group(0)} -> {new}   [{rel}]')
            return new

        out = rx.sub(one, s)
        if out != s:
            total += counter[0]
            if not dry:
                open(full, 'w', encoding='utf-8').write(out)
        if leftovers:
            for m in re.finditer(rf'(?<![\d.\w])[{D}]\.\d{{1,2}}(?![\d])', s):
                if any(a <= m.start() < b for a, b in spans):
                    continue
                a, b = max(0, m.start() - 70), m.end() + 30
                left.append(f'{rel}: …{s[a:b]}…'.replace('\n', ' '))
    for k, v in kinds.items():
        print(f'{k:8s} {len(v):5d}   e.g. ' + ' | '.join(sorted(set(x.split('   [')[0].replace(chr(10), ' ') for x in v))[:6]))
    print('references rewritten:', total)
    if leftovers:
        print(f'\n{len(left)} bare numbers left (check that none is a slide of decks 6–8):')
        for l in left:
            print('  ', l)
    return kinds


if __name__ == '__main__':
    main('--dry' in sys.argv, '--leftovers' in sys.argv)
