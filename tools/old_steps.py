"""Old exercises: lay each calculation out like the new exercises.

In every .step: a calculation line such as
    X = A = B = C      Y = D = E
becomes, per chain,
    start  X = <formula from the step's FORMULA line>
           X = A
             = B
    result X = C
Pieces after ⇒ go on their own line. Idempotent: steps already converted (they hold a 'start' label) are skipped.
    python tools/old_steps.py <page or source file> …
"""
import html as H
import re
import sys

SEP = re.compile(r'<br\s*/?>|(?:\s|&nbsp;)*(?<![A-Za-z0-9#]);(?:\s|&nbsp;){2,}|,(?:\s|&nbsp;){2,}|(?:\s|&nbsp;){3,}|(?:&nbsp;){2,}')
ARROW = re.compile(r'\s*(?:⇒|&rArr;)\s*')


def plain(h):
    return re.sub(r'\s+', '', H.unescape(re.sub(r'<[^>]+>', '', h)).replace('\xa0', ' '))


def plain_sp(h):
    return H.unescape(re.sub(r'<[^>]+>', '', h)).replace('\xa0', ' ')


def clean(h):
    h = re.sub(r'^(?:\s|&nbsp;)+|(?:\s|&nbsp;|,)+$', '', h)
    return h


def split_top(h, sep=' = '):
    """split at sep outside brackets and tags"""
    out, depth, cur, i = [], 0, '', 0
    while i < len(h):
        if h[i] == '<':
            j = h.find('>', i)
            cur += h[i:j + 1]
            i = j + 1
            continue
        c = h[i]
        if c in '([{':
            depth += 1
        elif c in ')]}':
            depth -= 1
        if depth == 0 and h.startswith(sep, i):
            out.append(cur)
            cur = ''
            i += len(sep)
            continue
        cur += c
        i += 1
    out.append(cur)
    return [x.strip() for x in out]


def formulas(step):
    fs = {}
    for m in re.finditer(r'<div class="eqline f"><span class="c">[^<]*</span>(.*?)</div>', step, re.S):
        for part in SEP.split(m.group(1)):
            for p2 in [y for x in re.split(r'\s*;\s*', part) for y in split_top(x, ', ')]:
                bits = split_top(p2)
                if len(bits) >= 2 and not re.search(r'\b(with|if|for|where|and)\b|:', plain_sp(p2)):
                    for k in range(len(bits) - 1):
                        fs.setdefault(plain(bits[k]), bits[k + 1])
    return fs


def eq(inner, cls=''):
    return f'<div class="eqline{(" " + cls) if cls else ""}">{inner}</div>'


def chain_lines(piece, fs):
    bits = split_top(piece)
    if len(bits) < 2:
        return [eq(piece)]
    lhs, rest = bits[0], bits[1:]
    out = []
    f = fs.get(plain(lhs))
    if f is not None and plain(f) != plain(rest[0]):
        out.append(eq(f'<span class="c st">start</span> {lhs} = {f}'))
    if len(rest) == 1:
        out.append(eq(f'{lhs} = {rest[0]}', 'res'))
        return out
    out.append(eq(f'{lhs} = {rest[0]}'))
    for r in rest[1:-1]:
        out.append(eq(f'= {r}'))
    long_lhs = len(plain(lhs)) > 14 or ':' in plain_sp(lhs)
    out.append(eq(f'= {rest[-1]}' if long_lhs else f'{lhs} = {rest[-1]}', 'res'))
    return out


CMP = re.compile(r'\s(?:&gt;|&lt;|>|<|≫|≪|»|«|&raquo;|&laquo;|&Gt;|&Lt;)\s')


def split_compare(p):
    """'a = b = 1.6 > c = 1.5' -> ['a = b = 1.6', '> c = 1.5'] (comparison with a second equation)"""
    t = re.sub(r'<[^>]+>', lambda m: ' ' * len(m.group(0)), p)   # hide tags, keep positions
    for m in CMP.finditer(t):
        if ' = ' in t[:m.start()] and ' = ' in t[m.end():]:
            return [p[:m.start()].strip(), p[m.start():].strip()]
    return [p]


def split_results(p):
    """'a = 1, b = 2' -> ['a = 1', 'b = 2'] (only where the part after ', ' is its own short equation)"""
    parts = split_top(p, ', ')
    out = []
    for q in parts:
        b = split_top(q)
        new_eq = len(b) >= 2 and len(plain(b[0])) <= 12 and not re.search(r'\b(check|with|if|for|where|and|on|in)\b', plain_sp(b[0]))
        if out and new_eq:
            out.append(q)
        elif out:
            out[-1] += ', ' + q
        else:
            out.append(q)
    return out if all(' = ' in x for x in out) else [p]


def convert_step(step):
    if 'class="c st"' in step:
        return step
    fs = formulas(step)
    started = set()

    def line(m):
        inner = m.group(2)
        pieces = [clean(p) for p in SEP.split(inner) if clean(p)]
        out = []
        for p in pieces:
            parts = ARROW.split(p)
            for k, q in enumerate(parts):
                q = clean(q)
                if not q:
                    continue
                lines = []
                for r in [z for y in split_compare(q) for z in split_results(y)]:
                    if re.match(r'(?:&gt;|&lt;|>|<|≫|≪|»|«|&raquo;|&laquo;)\s', r):
                        lines.append(eq(r))
                        continue
                    ls = chain_lines(r, fs)
                    key = plain(split_top(r)[0])
                    if 'class="c st"' in ls[0] and key in started:
                        ls = ls[1:]
                    started.add(key)
                    lines += ls
                if not lines:
                    continue
                if k > 0 and 'class="c st"' not in lines[0]:
                    lines[0] = lines[0].replace('">', '">⇒ ', 1)
                out += lines
        return ''.join(out)
    return re.sub(r'<div class="eqline( res)?">((?:(?!</?div).)*)</div>', line, step, flags=re.S)


def _balanced_end(s, i):
    d = 0
    for m in re.finditer(r'<div\b|</div>', s[i:]):
        d += 1 if m.group(0) == '<div' else -1
        if d == 0:
            return i + m.end()
    return len(s)


def convert(doc):
    out, pos = [], 0
    for m in re.finditer(r'<div class="step">', doc):
        if m.start() < pos:
            continue
        e = _balanced_end(doc, m.start())
        out.append(doc[pos:m.start()] + convert_step(doc[m.start():e]))
        pos = e
    out.append(doc[pos:])
    doc = ''.join(out)
    if 'class="c st"' in doc and 'OLDSTEPS-CSS' not in doc:
        css = ('<!-- OLDSTEPS-CSS:BEGIN --><style>.eqline .c.st{background:#1d3a5c;color:#9fd0ff;border-radius:4px;'
               'padding:0 5px;margin-right:6px;font-size:.78em;text-transform:uppercase;letter-spacing:.06em}'
               '.eqline+.eqline{margin-top:4px}</style><!-- OLDSTEPS-CSS:END -->')
        doc = doc.replace('</head>', css + '</head>', 1) if '</head>' in doc else css + doc
    return doc


if __name__ == '__main__':
    for p in sys.argv[1:]:
        s = open(p, encoding='utf-8').read()
        t = convert(s)
        if t != s:
            open(p, 'w', encoding='utf-8').write(t)
            print('steps laid out:', p)


# ---- study-guide pages: worked lines in <div class="formula"> boxes ----
GSEP = re.compile(r'(?:\s|&nbsp;)*\|(?:\s|&nbsp;)*|<br\s*/?>')


def _guide_piece(p):
    p = clean(p)
    if not p:
        return []
    lead = ''
    m = re.match(r'(.*?)\s*(?:&rarr;|→)\s*(.*)$', p)
    if m and ' = ' in m.group(2):
        lead, p = m.group(1) + ' &rarr;', m.group(2)
    bits = split_top(p)
    txt = plain_sp(p)
    if (len(bits) < 3 or re.search(r'⇒|\b(where|with|if|for|and|first|null)\b|:', txt)
            or len(plain(bits[0])) > 10 or ' ' in plain_sp(bits[0]).strip()):
        return [(lead + ' ' + p).strip()] if lead else [p]
    lhs, rest = bits[0], bits[1:]
    out = []
    if lead:
        out.append(lead)
    out.append(f'{lhs} = {rest[0]}')
    out += [f'&nbsp;&nbsp;&nbsp;= {r}' for r in rest[1:-1]]
    out.append(f'<b>{lhs} = {rest[-1]}</b>')
    return out


def convert_guide(doc):
    def box(m):
        inner = m.group(1)
        if 'class="gline"' in inner or ' = ' not in inner or re.search(r'Typical givens|<div', inner):
            return m.group(0)
        pieces = [x for x in GSEP.split(inner) if clean(x)]
        lines = [l for p in pieces for l in _guide_piece(p)]
        if not any(l.startswith('&nbsp;&nbsp;&nbsp;= ') or l.startswith('<b>') for l in lines):
            return m.group(0)                    # nothing to unfold
        return '<div class="formula">' + ''.join(f'<span class="gline">{l}</span>' for l in lines) + '</div>'
    doc = re.sub(r'<div class="formula">((?:(?!</?div).)*)</div>', box, doc, flags=re.S)
    if 'class="gline"' in doc and 'GUIDESTEPS-CSS' not in doc:
        css = ('<!-- GUIDESTEPS-CSS:BEGIN --><style>.formula:has(> .gline){display:block!important}.formula .gline{display:block;padding:2px 0}'
               '.formula .gline b{color:#7fe6cf}</style><!-- GUIDESTEPS-CSS:END -->')
        doc = doc.replace('</head>', css + '</head>', 1)
    return doc


if __name__ == '__main__' and False:
    pass
