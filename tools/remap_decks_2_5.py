"""One-off (2026-11-20): the professor replaced Decks 2-5 by the WS 2026/27 versions
  Part 2 Plane Waves (32 slides, was 31), Part 3 Plane Waves at interfaces - updated (22, was 20),
  Part 4 Parallel plate waveguides (23, was 26), Part 5 Rectangular waveguides (30, was 25).
This rewrites every reference to an old slide number of these decks to the new number.
Old decks kept in slides/old/<n>_WS2025-26.pdf; mapping explained in slides_review/notes/deck<n>.md.

usage: python tools/remap_decks_2_5.py [--dry]
Slides that no longer exist (exercise-position slides) map to None and are reported, not rewritten."""
import re, sys, glob, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

MAP = {
    # deck 2: + 2.12 Poynting magnitude, + 2.31 animation, − old 2.17 "Exercise I"
    '2': {**{i: i for i in range(1, 12)}, 12: 14, 13: 13, 14: 15, 15: 16, 16: 17, 17: None,
          **{i: i for i in range(18, 31)}, 31: 32},
    # deck 3: + 3.7-3.10 wire-grid polarizer example, − old 3.7 / 3.17 exercise slides
    '3': {1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: None, 8: 11, 9: 12, 10: 13, 11: 14, 12: 15, 13: 16,
          14: 17, 15: 18, 16: 19, 17: None, 18: 20, 19: 21, 20: 22},
    # deck 4: reordered; + 4.3 dielectric waveguides; Faraday + Ampere on one slide (4.6); TM0 merged into 4.22
    '4': {1: 1, 2: 2, 3: 4, 4: 1, 5: 5, 6: 6, 7: 6, 8: 7, 9: 8, 10: 9, 11: 11, 12: 10, 13: 12, 14: 13,
          15: 17, 16: 14, 17: 15, 18: 18, 19: 19, 20: 16, 21: 20, 22: 21, 23: 23, 24: 22, 25: 22, 26: None},
    # deck 5: + 5.2 dimensions moved to the front, + 5.18 explicit f_c, + 5.25-5.30 waveguide losses
    '5': {1: 1, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 9, 9: 10, 10: 11, 11: 12, 12: 13, 13: 14, 14: None,
          15: 15, 16: 16, 17: 2, 18: 18, 19: 19, 20: 20, 21: 21, 22: 22, 23: 23, 24: 24, 25: None},
}
# old 5.18 held k_z, the propagation condition and (derived) the cut-off; the new deck splits this into
# 5.17 (k_z, propagating / attenuated) and 5.18 (f_c formula). References are mapped to 5.18 (cut-off),
# which is what the exercises cite it for; the lecture page explains both slides.

D = '2345'
missing = []


def new(deck, n, where):
    v = MAP[deck].get(int(n), 'x')
    if v == 'x' or v is None:
        missing.append(f'{deck}.{n} in {where}')
        return None
    return v


def sub_num(deck, n, where, fmt):
    v = new(deck, n, where)
    return fmt(v) if v is not None else None


def main(dry):
    files = (glob.glob(os.path.join(ROOT, 'public', '*.js')) + [os.path.join(ROOT, 'tools', 'slide_check.py')] +
             glob.glob(os.path.join(ROOT, 'tools', 'twist_solutions', '*.js')) + glob.glob(os.path.join(ROOT, 'tools', 'twist_questions', '*.js')) +
             glob.glob(os.path.join(ROOT, 'tools', 'official', '*.html')) + glob.glob(os.path.join(ROOT, 'tools', 'books', '*.py')) +
             [os.path.join(ROOT, 'tools', 'lectures', f'L{n}.html') for n in (1, 6, 7, 8)] +
             [p for p in glob.glob(os.path.join(ROOT, 'pages', '*.html')) if not os.path.basename(p).startswith('lecture')])
    files = [f for f in files if os.path.exists(f) and not f.endswith('slide-figs.js')]
    total = 0
    for f in files:
        rel = os.path.relpath(f, ROOT)
        s = open(f, encoding='utf-8').read()
        count = [0]

        def keyrep(m):
            v = new(m.group(2), m.group(3), rel)
            if v is None:
                return m.group(0)
            count[0] += 1
            return f'{m.group(1)}{m.group(2)}.{v}{m.group(4)}'

        def linkrep(m):
            v = new(m.group(1), m.group(2), rel)
            if v is None:
                return m.group(0)
            count[0] += 1
            return f'#s{m.group(1)}-{v}'

        def prose(m):
            def one(k):
                v = new(k.group(1), k.group(2), rel)
                if v is None:
                    return k.group(0)
                count[0] += 1
                return f'{k.group(1)}.{v}'
            return m.group(1) + re.sub(rf'\b([{D}])\.(\d{{1,2}})\b', one, m.group(2))

        out = s
        # quoted keys: s('2.14'  s: '2.14'  '2.14':  W['2.14']  "2.14"  data-s="2.14"
        out = re.sub(rf"""(s\(['"]|s: ?['"]|^\s*['"]|W\[['"]|\bs=['"]|data-s=['"]|[\[,{{]\s*['"])([{D}])\.(\d{{1,2}})(['"])""", keyrep, out, flags=re.M)
        # anchors #s2-14
        out = re.sub(rf'#s([{D}])-(\d{{1,2}})\b', linkrep, out)
        # prose: slide 2.14 / slides 2.14 and 3.4 / Slides 4.19–4.20 / (slide 3.13, 3.14) / slide&nbsp;3.4
        out = re.sub(rf'([Ss]lides?(?:\s|&nbsp;)+|[Ss]l\.\s*)((?:[{D}])\.\d{{1,2}}(?:\s*(?:,|/|and|&amp;|&|–|-|—|&ndash;|or|\+)\s*(?:[{D}])\.\d{{1,2}})*)\b', prose, out)
        if out != s:
            total += count[0]
            print(f'{count[0]:4d}  {rel}')
            if not dry:
                open(f, 'w', encoding='utf-8').write(out)
    print('references rewritten:', total)
    if missing:
        print('NOT rewritten (slide no longer exists):')
        for m in sorted(set(missing)):
            print('   ', m)


if __name__ == '__main__':
    main('--dry' in sys.argv)
