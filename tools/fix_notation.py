"""Replace combining-mark notation that many fonts draw as boxes (□):
    X⃗ (U+20D7 arrow above)  -> <span class="nvec">X</span>
    x̂ (U+0302 hat)          -> <span class="nhat">x</span>
    k̲ (U+0332 underline)    -> <span class="nul">k</span>
Only HTML text is changed — never <script>, <style>, <svg> or HTML attributes, so diagrams and
calculators stay untouched. A small CSS block (between NOTATION-CSS markers) is added to <head>.
usage: python tools/fix_notation.py [files...]   (default: every page in pages/ and the lecture sources)"""
import glob, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MARKS = {'⃗': 'nvec', '̂': 'nhat', '̲': 'nul'}

ARROW = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 8'%3E"
         "%3Cpath d='M1 4H17M13 1L18 4L13 7' fill='none' stroke='black' stroke-width='1.6' "
         "stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")
HAT = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E"
       "%3Cpath d='M1 5L5 1L9 5' fill='none' stroke='black' stroke-width='1.4' "
       "stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")
CSS = f"""<!-- NOTATION-CSS:BEGIN -->
<style>
.nvec,.nhat{{position:relative;display:inline-block;line-height:1;padding-top:.34em;margin-top:-.2em;font-style:inherit}}
.nvec::after,.nhat::after{{content:"";position:absolute;top:.02em;background:currentColor;pointer-events:none}}
.nvec::after{{left:-.04em;right:-.12em;height:.36em;-webkit-mask:url("{ARROW}") no-repeat center/100% 100%;mask:url("{ARROW}") no-repeat center/100% 100%}}
.nhat::after{{left:12%;right:12%;height:.28em;-webkit-mask:url("{HAT}") no-repeat center/100% 100%;mask:url("{HAT}") no-repeat center/100% 100%}}
.nul{{text-decoration:underline;text-underline-offset:.16em;text-decoration-thickness:.07em}}
</style>
<!-- NOTATION-CSS:END -->"""

PROTECT = re.compile(r'(<script\b.*?</script>|<style\b.*?</style>|<svg\b.*?</svg>|<!--.*?-->|<[^>]+>)', re.S | re.I)


def convert_text(text):
    out, i = [], 0
    while i < len(text):
        ch = text[i]
        if i + 1 < len(text) and text[i + 1] in MARKS and ch not in '<>&':
            out.append(f'<span class="{MARKS[text[i + 1]]}">{ch}</span>')
            i += 2
        else:
            out.append(ch)
            i += 1
    return ''.join(out)


def convert_html(html):
    parts = PROTECT.split(html)
    for k in range(0, len(parts), 2):          # even indexes = plain text between tags
        parts[k] = convert_text(parts[k])
    return ''.join(parts)


def add_css(html):
    html = re.sub(r'<!-- NOTATION-CSS:BEGIN -->.*?<!-- NOTATION-CSS:END -->\n?', '', html, flags=re.S)
    if not re.search(r'class="(nvec|nhat|nul)"', html):
        return html
    m = re.search(r'</head>', html, re.I)
    return html[:m.start()] + CSS + '\n' + html[m.start():] if m else CSS + '\n' + html


def main(files):
    for f in files:
        s = open(f, encoding='utf-8').read()
        if not any(c in s for c in MARKS) and 'NOTATION-CSS' not in s and not re.search(r'class="(nvec|nhat|nul)"', s):
            continue
        before = sum(s.count(c) for c in MARKS)
        is_fragment = os.path.basename(os.path.dirname(f)) == 'lectures'
        t = convert_html(s)
        if not is_fragment:
            t = add_css(t)
        left = sum(t.count(c) for c in MARKS)
        if t != s:
            open(f, 'w', encoding='utf-8').write(t)
        print(f'{os.path.relpath(f, ROOT):60} fixed {before - left:4}  left (inside diagrams/scripts) {left}')


if __name__ == '__main__':
    files = sys.argv[1:] or sorted(glob.glob(os.path.join(ROOT, 'pages', '*.html'))) + \
        sorted(glob.glob(os.path.join(ROOT, 'tools', 'lectures', 'L*.html')))
    main(files)
