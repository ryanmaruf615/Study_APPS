"""Write multiplication as * in equations and calculations (lecture and cheat-sheet pages).

    a·b  ->  a*b        (multiplication)
    x = 1 · y = 2  ->  x = 1 ; y = 2    (a dot that separates two statements or list items)
    ∇·F, D·dS, k·r, n·(...)  ->  •     (vector dot products keep a dot, as •)

Only text blocks are touched (p, li, td, and equation/definition boxes); headings, the section menu, block
labels ("B · In simple words"), buttons, scripts and styles keep their dots. Used by build_lectures.py and
build_cheatsheet.py on the finished page HTML.
"""
import html as _html
import re

DOT = r'(?:·|&middot;|&sdot;|⋅|&#183;|&#xB7;)'
SP = r'(?:\s|&nbsp;|&#160;|&thinsp;|&ensp;)'
SPACED = re.compile(SP + r'+' + DOT + SP + r'+')
UNSPACED = re.compile(DOT)
RELSYM = re.compile(r'[=≈⇒:<>≤≥∝→⟹⟺⇔≡≪≫⊥≠∥]|&[lg]t;')
SLIDEREF = re.compile(r'\(\d+\.\d+[a-z]?(?:,\s*\d+\.\d+)*\)\s*$')
MATHCH = re.compile(r'[\d()\[\]{}√π²³⁴⁻⁺⁰¹⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉ₐₑₓₖ/^+−|∂∇∫∮∑_α-ωΑ-Ω°%]')
UNITS = {'hz', 'khz', 'mhz', 'ghz', 'thz', 'km', 'nm', 'µm', 'um', 'mm', 'cm', 'db', 'dbi', 'dbm', 'dbw', 'sin',
         'cos', 'tan', 'exp', 'log', 'ln', 're', 'im', 'np', 'ps', 'ns', 'µs', 'kbit', 'mbit', 'gbit', 'sr', 'rad'}
VEC_END = re.compile(r'<span class="(?:nvec|nhat)"[^>]*>[^<]*</span>(?:<su[bp]>[^<]*</su[bp]>)?\s*$')
VEC_START = re.compile(r'^\s*\(\s*<span class="nvec"')
BLOCKS = re.compile(
    r'(<(p|li|td)(?:\s[^>]*)?>)((?:(?!<(?:p|li|td|div|ul|ol|table|tr|details)\b).)*?)(</\2>)'
    r'|(<div class="(?:eq[^"]*|d|br|note|warn|kick|use)"[^>]*>)((?:(?!<(?:div|p|ul|ol|table|li|details)\b).)*?)(</div>)'
    r'|(</summary>)((?:(?!<(?:div|p|ul|ol|table|li|details)\b).)*?)(</details>)', re.S)


def _plain(h):
    return _html.unescape(re.sub(r'<[^>]+>', '', h))


def _mathy(tok):
    t = tok.strip(' ,;.:\u00a0')
    if not t or not re.search(r'[\w(\[√∂∇]', t):
        return False
    if MATHCH.search(t):
        return True
    return len(t) <= 2 or t.lower() in UNITS


NUMITEM = re.compile(r'^\s*[−-]?\d[\d.,]*\s*(?:[a-zA-Zµ°%/]+)?\s*$')
PROSE = re.compile(r'^[A-Za-z][a-z]{3,}')


def _decide(a_html, b_html, nxt_html=''):
    """What the spaced dot between a and b means: '*', ';' or '•' (nxt = the item after b, if any)."""
    if VEC_END.search(a_html) and VEC_START.match(b_html):
        return '•'                      # n · (D2 − D1)
    a, b, nxt = _plain(a_html), _plain(b_html), _plain(nxt_html)
    mb = RELSYM.search(b)
    lhs = b[:mb.start()].strip() if mb else ''
    if RELSYM.search(a) and mb and lhs and (not re.match(r'[(−-]*[\d.]', lhs) or b[mb.start()] == ':'):
        return ';'                      # two statements: "x = 1 · y = 2", "λ/2: 78° · 3λ/4: 64°"
    if SLIDEREF.search(a) or re.match(r'\s*\d+ slides', b):
        return ';'                      # "... (3.18) · next item", "Deck 7 · 48 slides"
    a_last = a.split()[-1] if a.split() else ''
    b_toks = b.split()
    b_first = b_toks[0] if b_toks else ''
    # lists of values: "1.76 · 1.85 · 2.15", "NA = 0.122 · 5.27 Mbit/s", "46.9 nm · 1.76 ns"
    if NUMITEM.match(b) and (NUMITEM.match(nxt) or NUMITEM.match(a_last + ' ') and (NUMITEM.match(a) or RELSYM.search(a) or
                                                                             re.search(r'[a-zµ]$', a_last))):
        if not re.match(r'^\s*[\d.,]+\s*$', b) or NUMITEM.match(nxt) or NUMITEM.match(a):
            return ';'
    if re.search(r'[a-zµ]$', a_last) and a_last.lower() in UNITS and NUMITEM.match(b):
        return ';'
    if not mb and len(b_toks) > 1 and PROSE.match(b_toks[1]) and b_toks[1].lower() not in UNITS:
        return ';'                      # "β − jα · σ/(ωε) decides"
    return '*' if (_mathy(a_last) and _mathy(b_first)) else ';'


def _unspaced(text):
    t = re.sub(r'∇' + DOT, '∇•', text)
    t = re.sub(DOT + r'(?=d(?:S|l|A|s|V)\b|d<)', '•', t)                 # D·dS, H·dl
    t = re.sub(r'(?<![\w>])(k|r̂|k̂)' + DOT + r'(?=r\b)', r'\1•', t)       # k·r
    return UNSPACED.sub('*', t)


def convert_inner(inner):
    parts = SPACED.split(inner)
    out = parts[0]
    for i in range(len(parts) - 1):
        d = _decide(parts[i], parts[i + 1], parts[i + 2] if i + 2 < len(parts) else '')
        out += {'*': ' * ', '•': ' • ', ';': '&nbsp;&nbsp;;&nbsp;&nbsp;'}[d] + parts[i + 1]
    return _unspaced(out)


def star_html(doc):
    """Convert every text block of a finished page (scripts and styles are left alone)."""
    keep = []

    def hide(m):
        keep.append(m.group(0))
        return f'\x00{len(keep) - 1}\x00'
    doc = re.sub(r'<(script|style|nav|h[1-6]|button|title|footer)\b.*?</\1>', hide, doc, flags=re.S)
    doc = re.sub(r'(?<=<summary>).*?(?=</summary>)', hide, doc, flags=re.S)
    doc = re.sub(r'<span class="(?:lab|slides)"[^>]*>.*?</span>', hide, doc, flags=re.S)
    doc = re.sub(r'<p class="legend[^"]*"[^>]*>.*?</p>', hide, doc, flags=re.S)

    def rep(m):
        g = [x for x in m.groups() if x is not None]
        if len(g) == 4:                 # p/li/td: open, tagname, inner, close
            return g[0] + convert_inner(g[2]) + g[3]
        return g[0] + convert_inner(g[1]) + g[2]
    doc = BLOCKS.sub(rep, doc)
    return re.sub(r'\x00(\d+)\x00', lambda m: keep[int(m.group(1))], doc)
