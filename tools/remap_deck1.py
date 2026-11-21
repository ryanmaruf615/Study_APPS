"""One-off: the professor replaced Deck 1 (39 slides, WS 2025/26) by "Part 1 — Maxwell's Equations" (58 slides,
WS 2026/27). This rewrites every reference to an old Deck-1 slide number to the new number.
Old deck kept in slides/old/1_WS2025-26.pdf.  usage: python tools/remap_deck1.py [--dry]"""
import re, sys, glob, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OLD_TO_NEW = {1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 12, 7: 13, 8: 15, 9: 16, 10: 17, 11: 19, 12: 30, 13: 32, 14: 33,
              15: 31, 16: 34, 17: 42, 18: 43, 19: 45, 20: 44, 21: 51, 22: 52, 23: 54, 24: 20, 25: 21, 26: 22,
              27: 36, 28: 27, 29: 35, 30: 24, 31: 40, 32: 39, 33: 48, 34: 47, 35: 53, 36: 54, 37: 50, 38: 55, 39: 58}

new = lambda n: OLD_TO_NEW[int(n)]

PATTERNS = [
    # s('1.22'  /  s: '1.22'  /  '1.22':  /  W['1.15']
    (re.compile(r"""(s\(['"]|s: ?['"]|^\s*['"]|W\[['"])1\.(\d{1,2})(['"])""", re.M), lambda m: f"{m.group(1)}1.{new(m.group(2))}{m.group(3)}"),
    # links  #s1-22
    (re.compile(r"#s1-(\d{1,2})\b"), lambda m: f"#s1-{new(m.group(1))}"),
    # prose: "slide 1.13", "slides 1.13 and 1.18", "Slides 1.12–1.15", "slide 1.13 / 1.18"
    (re.compile(r"([Ss]lides?\s+)(1\.\d{1,2}(?:\s*(?:,|/|and|&|–|-)\s*1\.\d{1,2})*)\b"),
     lambda m: m.group(1) + re.sub(r"1\.(\d{1,2})", lambda k: f"1.{new(k.group(1))}", m.group(2))),
]

FILES = (glob.glob(os.path.join(ROOT, 'public', '*.js')) + glob.glob(os.path.join(ROOT, 'tools', 'slide_check.py')) +
         glob.glob(os.path.join(ROOT, 'tools', 'twist_solutions', '*.js')) + glob.glob(os.path.join(ROOT, 'tools', 'twist_questions', '*.js')) +
         glob.glob(os.path.join(ROOT, 'tools', 'official', '*.html')) + glob.glob(os.path.join(ROOT, 'tools', 'lectures', 'L[2-8].html')) +
         [p for p in glob.glob(os.path.join(ROOT, 'pages', '*.html')) if not os.path.basename(p).startswith('lecture')])


def main(dry):
    total = 0
    for f in FILES:
        s = open(f, encoding='utf-8').read()
        out, n = s, 0
        for rx, fn in PATTERNS:
            out, k = rx.subn(fn, out)
            n += k
        if out != s:
            total += n
            print(f'{n:3d}  {os.path.relpath(f, ROOT)}')
            if not dry:
                open(f, 'w', encoding='utf-8').write(out)
    print('references rewritten:', total)


if __name__ == '__main__':
    main('--dry' in sys.argv)
