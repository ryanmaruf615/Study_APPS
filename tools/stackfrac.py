"""Stacked fractions: turn a/b in the calculation lines of a finished page into numerator over a line over
denominator.

    <span class="fr"><span class="nu">a</span><span class="de">b</span></span>

Which division gets stacked:
  * a/b with no spaces: the numerator and the denominator are the nearest operand on each side: a word, a number,
    a (bracketed group), a function such as √(…) or cos φ, each with its sub/superscripts. a*b/c becomes
    a*(b/c), which is the same value.
  * a / b with spaces: everything back to / up to the nearest = ; ⇒ ≈ ≤ ≥ < > (or the start / end of the line), so
    "1*10⁻⁶ m / 0.3458 = 2.89" stacks "1*10⁻⁶ m" over "0.3458".
  * units stay inline (m/s, ps/(nm*km), 1/Ω, rad/m …).
a*b/c shows a*b over c (same value). A bracket that encloses a whole numerator or denominator is dropped: (a + b)/c shows a + b over c.

Used by the page builders (build_new_exercises.py, build_official_pages.py) and for hand-made pages:
    python tools/stackfrac.py pages/some_page.html …
"""
import html as H
import re
import sys

STACK_CSS = (
    '<!-- STACKFRAC-CSS:BEGIN --><style>'
    '.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 .14em;line-height:1.15}'
    '.fr>.nu{padding:0 .2em .08em}'
    '.fr>.de{padding:.1em .2em 0;border-top:1.5px solid currentColor}'
    '.fr .fr{font-size:.92em}'
    '</style><!-- STACKFRAC-CSS:END -->'
)

UNITS = {
    'm', 's', 'km', 'nm', 'ps', 'ns', 'µs', 'µm', 'mm', 'cm', 'dB', 'rad', 'V', 'A', 'S', 'J', 'K', 'Ω', 'Ωm', 'bit',
    'Mbit', 'Gbit', 'Hz', 'MHz', 'GHz', 'W', 'mW', 'H', 'F', 'C', 'm²', 's²', 'sr', 'kg', 'deg', 'Js', 'J*s',
    'nm*km', 'm*s', 'ps/nm', 'As', 'Vm', 'Vs', 'Am', 'N', 'A²', 'W/m²', 'W', 'm²', 'mW', 'S/m', 'A/m', 'V/m', 'F/m', 'H/m',
}
WORDS = {'table', 'interp', 'cosine', 'sine', 'top', 'bottom', 'and', 'or', 'mu', 'epsilon', 'input', 'output'}
FUNCS = ('sin', 'cos', 'tan', 'Re', 'Im', 'ln', 'log', 'exp')

# tokens: html tag, entity, whitespace run, or one other character
TOK = re.compile(r'<[/!A-Za-z][^>]*>|&[#\w]+;|\s+|.', re.S)
OPEN, CLOSE = '([{', ')]}'
HARD = re.compile(r'<br\s*/?>|</?(?:div|p|li|td|tr|table|ul|ol|h\d)\b[^>]*>', re.I)


OPEN_S = re.compile(r'<su[bp]\b[^>]*>')
CLOSE_S = re.compile(r'</su[bp]>')


def _skip_back(toks, i):
    """toks[i] is a closing </sub>/</sup>: return the index just before its matching opening tag"""
    d = 0
    while i >= 0:
        if CLOSE_S.fullmatch(toks[i]):
            d += 1
        elif OPEN_S.fullmatch(toks[i]):
            d -= 1
            if d == 0:
                return i - 1
        i -= 1
    return -1


def _skip_fwd(toks, i):
    """toks[i] is an opening <sub>/<sup>: return the index just after its matching closing tag"""
    d = 0
    while i < len(toks):
        if OPEN_S.fullmatch(toks[i]):
            d += 1
        elif CLOSE_S.fullmatch(toks[i]):
            d -= 1
            if d == 0:
                return i + 1
        i += 1
    return len(toks)


def _tokens(s):
    return TOK.findall(s)


def _ch(t):
    """the character a token stands for (entities decoded); tags stay as they are"""
    return H.unescape(t) if t.startswith('&') else t


def _is_ws(t):
    c = _ch(t)
    return c.isspace() or c == '\xa0'


def _plain(html):
    return H.unescape(re.sub(r'<[^>]+>', '', html)).replace('\xa0', ' ').strip()


ATOM_BREAK = set('+−-=;,*⇒≈≤≥<>→⇔:·•×±∓')


def _hard(t):
    return bool(HARD.fullmatch(t))


def _big(t):
    """separator that ends a spaced numerator/denominator"""
    if _hard(t):
        return True
    c = _ch(t)
    if c.isspace() and (len(c) >= 2 or '\n' in c):
        return True
    return c in ('=', ';', '⇒', '≈', '≤', '≥', '⇔', '→', '<', '>', '\xa0', '⟹', '⟺')


def _join_func_back(toks, i):
    """toks[i] is whitespace inside a numerator walk: is the word before it a function name (cos φ)?"""
    k = i - 1
    word = ''
    while k >= 0 and not _is_ws(toks[k]) and _ch(toks[k]) not in ATOM_BREAK and toks[k] not in OPEN + CLOSE + '/' \
            and not _hard(toks[k]):
        word = toks[k] + word
        k -= 1
    w = _plain(word)
    return (k if w and any(w.endswith(f) for f in FUNCS) else None)


def _atom_start(toks, j):
    i, depth = j, 0
    while i >= 0:
        t = toks[i]
        if _hard(t):
            return i + 1
        if CLOSE_S.fullmatch(t):                   # a whole sub/superscript belongs to the operand
            i = _skip_back(toks, i)
            continue
        if re.fullmatch(r'<su[bp]>', t):
            return i + 1
        if t in CLOSE:
            depth += 1
        elif t in OPEN:
            if depth == 0:
                return i + 1
            depth -= 1
        elif depth == 0:
            c = _ch(t)
            if _is_ws(t):
                k = _join_func_back(toks, i)
                if k is not None:
                    i = k
                    continue
                return i + 1
            if c == '*' and i > 0 and (toks[i - 1] in CLOSE or 'class="fr"' in toks[i - 1]):
                return i + 1                     # (a/b)*(c − d)/e: keep the bracket before * outside
            if (c in ATOM_BREAK and c != '*') or t == '/':
                return i + 1
        i -= 1
    return 0


def _atom_end(toks, j):
    i, depth, n = j, 0, len(toks)
    while i < n:
        t = toks[i]
        if _hard(t):
            return i
        if OPEN_S.fullmatch(t):
            i = _skip_fwd(toks, i)
            continue
        if re.fullmatch(r'</su[bp]>', t):
            return i
        if t in OPEN:
            depth += 1
        elif t in CLOSE:
            if depth == 0:
                return i
            depth -= 1
        elif depth == 0:
            c = _ch(t)
            if c in '−-' and i == j:                  # sign of the denominator
                i += 1
                continue
            if _is_ws(t):
                w = _plain(''.join(toks[j:i]))
                if w and (w in FUNCS or any(w.endswith(f) for f in FUNCS)):
                    i += 1
                    continue
                return i
            if c in ATOM_BREAK or t == '/':
                return i
        i += 1
    return n


def _span_back(toks, j):
    i, depth = j, 0
    while i >= 0:
        t = toks[i]
        if CLOSE_S.fullmatch(t):                   # skip a whole sub/superscript
            i = _skip_back(toks, i)
            continue
        if re.fullmatch(r'<su[bp]>', t):           # we started inside a script: stop
            return i + 1
        if t in CLOSE:
            depth += 1
        elif t in OPEN:
            if depth == 0:
                return i + 1
            depth -= 1
        elif depth == 0 and _big(t):
            return i + 1
        i -= 1
    return 0


def _span_fwd(toks, j):
    i, depth = j, 0
    while i < len(toks):
        t = toks[i]
        if OPEN_S.fullmatch(t):
            i = _skip_fwd(toks, i)
            continue
        if re.fullmatch(r'</su[bp]>', t):
            return i
        if t in OPEN:
            depth += 1
        elif t in CLOSE:
            if depth == 0:
                return i
            depth -= 1
        elif depth == 0 and _big(t):
            return i
        i += 1
    return len(toks)


def _strip_ws(toks, a, b):
    while a < b and _is_ws(toks[a]):
        a += 1
    while b > a and _is_ws(toks[b - 1]):
        b -= 1
    return a, b


def _unwrap(html):
    """drop a bracket pair that encloses the whole part"""
    h = html.strip()
    if len(h) > 1 and h[0] == '(' and h[-1] == ')':
        depth = 0
        for k, ch in enumerate(h):
            depth += ch == '('
            depth -= ch == ')'
            if depth == 0 and k < len(h) - 1:
                return h
        return h[1:-1]
    return h


def _is_unit(html):
    if re.search(r'<su[bp]\b', html):          # n_s is a symbol, not 'ns'
        return False
    p = _plain(html).strip('()[] ')
    return p in UNITS or all(x in UNITS for x in re.split(r'[*·]', p) if x)


def _in_script(toks, idx):
    """is toks[idx] inside a <sub>/<sup>?"""
    d = 0
    for t in toks[:idx]:
        if re.fullmatch(r'<su[bp]>', t):
            d += 1
        elif re.fullmatch(r'</su[bp]>', t):
            d -= 1
    return d > 0


def convert(html):
    toks = _tokens(html)
    out_guard = 0
    while True:
        out_guard += 1
        if out_guard > 400:
            break
        # first '/' that is a division (not inside a tag: tags are single tokens)
        idx = next((k for k, t in enumerate(toks) if t == '/'), None)
        if idx is None:
            break
        if _in_script(toks, idx):
            toks[idx] = '\x00'
            continue
        spaced = idx > 0 and idx + 1 < len(toks) and _is_ws(toks[idx - 1]) and _is_ws(toks[idx + 1])
        if spaced:
            a = _span_back(toks, idx - 2)
            b = _span_fwd(toks, idx + 2)
            na, nb = _strip_ws(toks, a, idx)
            da, db = _strip_ws(toks, idx + 1, b)
        else:
            na = _atom_start(toks, idx - 1)
            nb = idx
            da = idx + 1
            db = _atom_end(toks, idx + 1)
            # a number in scientific form stays together: x/2.5*10^8 means x/(2.5*10^8)
            if (re.fullmatch(r'[−-]?[0-9.,]+', _plain(''.join(toks[da:db])) or '') and db + 3 < len(toks)
                    and toks[db] == '*' and toks[db + 1] == '1' and toks[db + 2] == '0' and OPEN_S.fullmatch(toks[db + 3])):
                db = _skip_fwd(toks, db + 3)
        num = ''.join(toks[na:nb])
        den = ''.join(toks[da:db])
        pn, pd = _plain(num), _plain(den)
        if (not pn or not pd or (_is_unit(den) and (_is_unit(num) or pn == '1'))
                or (pn.lower() in WORDS and pd.lower() in WORDS)):
            toks[idx] = '\x00'          # keep this slash inline
            continue
        frac = (f'<span class="fr"><span class="nu">{convert(_unwrap(num))}</span>'
                f'<span class="de">{convert(_unwrap(den))}</span></span>')
        toks = toks[:na] + [frac] + toks[db:]
    return ''.join(toks).replace('\x00', '/')


SELECTORS = [
    (r'<span class="gline">', 'span'),            # one worked line of a study-guide box
    # (regex for the opening tag, tag name) — innermost text of these elements is converted
    (r'<div class="eqline(?: f| res)?">', 'div'),
    (r'<div class="(?:solline|formula|calc|eq)[^"]*">', 'div'),
    (r'<td class="e">', 'td'),
    (r'<span class="pe">', 'span'),
    (r'<span class="pr">', 'span'),
    (r'<tr class="r"><td colspan="2">', 'td'),
]


def _convert_elements(doc, open_re, tag):
    out, pos = [], 0
    for m in re.finditer(open_re, doc):
        if m.start() < pos:
            continue
        start = m.end()
        depth, k = 1, start
        pat = re.compile(rf'<{tag}\b|</{tag}>')
        for mm in pat.finditer(doc, start):
            depth += 1 if mm.group(0).startswith(f'<{tag}') else -1
            if depth == 0:
                k = mm.start()
                break
        inner = doc[start:k]
        if tag == 'div' and 'class="gline"' in inner:   # lines were converted one by one
            out.append(doc[pos:k])
            pos = k
            continue
        # protect a leading FORMULA label
        lab = re.match(r'(\s*<span class="c">[^<]*</span>)', inner)
        head = lab.group(1) if lab else ''
        out.append(doc[pos:start] + head + convert(inner[len(head):]))
        pos = k
    out.append(doc[pos:])
    return ''.join(out)


def stack_html(doc):
    if 'STACKFRAC-CSS' in doc:
        return doc                               # already converted
    parts = re.split(r'(<script\b.*?</script>|<style\b.*?</style>)', doc, flags=re.S)
    for k in range(0, len(parts), 2):            # never touch scripts or styles
        for open_re, tag in SELECTORS:
            parts[k] = _convert_elements(parts[k], open_re, tag)
    doc = ''.join(parts)
    if 'STACKFRAC-CSS' not in doc and 'class="fr"' in doc:
        doc = doc.replace('</head>', STACK_CSS + '</head>', 1) if '</head>' in doc else STACK_CSS + doc
    return doc


if __name__ == '__main__':
    for p in sys.argv[1:]:
        s = open(p, encoding='utf-8').read()
        t = stack_html(s)
        if t != s:
            open(p, 'w', encoding='utf-8').write(t)
            print('stacked', p)
