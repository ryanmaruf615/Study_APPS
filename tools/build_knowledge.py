"""Build the chat bot's offline knowledge base from the course PDFs.

Writes data/knowledge/<source>.json — a list of chunks the server searches when the
chat bot calls its `search_course` tool:
    {"id", "kind", "doc", "ref", "title", "text"}

kind = "slides"  professor's lecture slides  (slides/1.pdf … 9.pdf, one chunk per slide, ref "3.12")
       "sheets"  professor's exercise sheets (pdfs/…, one chunk per page)
       "books"   textbooks in Folder/        (one chunk per ~1800 characters, ref "p. 123")

The hub pages themselves (lecture notes, exercise solutions, book chapter pages) are
indexed live by server.js, so they are not part of this file.

Usage:  python tools/build_knowledge.py            (everything)
        python tools/build_knowledge.py slides     (only one kind)
Needs:  pip install pypdfium2
"""
import json
import re
import sys
import time
from pathlib import Path

import pypdfium2 as pdfium

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "knowledge"

DECKS = {
    1: "Part 1 – Maxwell's equations",
    2: "Part 2 – Plane waves",
    3: "Part 3 – Plane waves at interfaces",
    4: "Part 4 – Parallel-plate waveguides",
    5: "Part 5 – Rectangular waveguides",
    6: "Part 6 – Optical waveguides",
    7: "Part 7 – Antenna design 1 (antenna basics)",
    8: "Part 8 – Antenna design 2 (arrays, links)",
    9: "Part 9 – Dipoles and aperture antennas",
}

SHEETS = [
    # (file, short name)
    ("pdfs/new pdfs/Field theory - Exercise 1.pdf", "New Exercise 1 (WS 2026/27)"),
    ("pdfs/new pdfs/Field theory - Exercise 2.pdf", "New Exercise 2 (WS 2026/27)"),
    ("pdfs/new pdfs/Field theory - Exercise 3.pdf", "New Exercise 3 (WS 2026/27)"),
    ("pdfs/new pdfs/Field theory - Exercise 4.pdf", "New Exercise 4 (WS 2026/27)"),
    ("pdfs/new pdfs/Field theory - Exercise 5.pdf", "New Exercise 5 (WS 2026/27)"),
    ("pdfs/new pdfs/Field theory - Exercise 6.pdf", "New Exercise 6 (WS 2026/27)"),
    ("pdfs/new pdfs/Field theory - Exercise 7.pdf", "New Exercise 7 (WS 2026/27)"),
] + [
    (f"pdfs/Field_theory Exercise {n}.pdf", f"Exercise {n}") for n in range(2, 16)
] + [
    ("pdfs/Field_theory Supplementary Exercises 07.01.2026.pdf", "Supplementary exercises"),
    ("pdfs/Antenna_Array_Exam_Exercise.pdf", "Antenna array exam exercise"),
    ("pdfs/Exercise2_Twisted_Questions.pdf", "Exercise 2 twisted questions"),
]

BOOKS = [
    ("Folder/Antenna Theory Analysis and Design 3rd ed.pdf", "balanis", "Balanis – Antenna Theory: Analysis and Design (3rd ed.)"),
    ("Folder/Collin. Foundations for Microwave Engineering.pdf", "collin", "Collin – Foundations for Microwave Engineering"),
]


def clean(t: str) -> str:
    t = t.replace("\r", "\n").replace("￾", "").replace("\x02", "-")
    t = re.sub(r"[ \t]+", " ", t)
    t = re.sub(r"\n\s*\n+", "\n", t)
    return t.strip()


def page_texts(path: Path):
    pdf = pdfium.PdfDocument(str(path))
    try:
        for i in range(len(pdf)):
            page = pdf[i]
            tp = page.get_textpage()
            yield i + 1, clean(tp.get_text_range())
            tp.close()
            page.close()
    finally:
        pdf.close()


BOILER = re.compile(r"^(Reproduction or distribution of these documents is strictly prohibited|Field Theory \| Winter \d{4}/\d{2}\s*\d*)\s*$", re.I)


def html_to_text(h: str) -> str:
    h = re.sub(r'<span class="nvec">(.*?)</span>', r"\1⃗", h)
    h = re.sub(r"<sup>(.*?)</sup>", r"^\1", h)
    h = re.sub(r"<sub>(.*?)</sub>", r"\1", h)
    h = re.sub(r"<br\s*/?>|</p>|</div>|</li>|</h3>|</tr>", "\n", h)
    h = re.sub(r"<li[^>]*>", "• ", h)
    h = re.sub(r"<[^>]+>", " ", h)
    for a, b in (("&amp;", "&"), ("&lt;", "<"), ("&gt;", ">"), ("&nbsp;", " "), ("&quot;", '"'), ("&#39;", "'")):
        h = h.replace(a, b)
    return clean(h)


def transcriptions(n: int) -> dict:
    """Clean slide-by-slide transcription from tools/lectures/L<n>.html (what the lecture page shows)."""
    f = ROOT / "tools" / "lectures" / f"L{n}.html"
    if not f.exists():
        return {}
    html = f.read_text(encoding="utf-8")
    out = {}
    for m in re.finditer(r'<section class="sl" data-s="([\d.]+)">(.*?)</section>', html, re.S):
        body = m.group(2)
        h3 = re.search(r"<h3>(.*?)</h3>", body, re.S)
        out[m.group(1)] = (html_to_text(h3.group(1)) if h3 else "", html_to_text(re.sub(r'<div class="sl-h">.*?</div>', "", body, count=1, flags=re.S)))
    return out


def build_slides():
    chunks = []
    for n, title in DECKS.items():
        p = ROOT / "slides" / f"{n}.pdf"
        if not p.exists():
            print("  missing", p)
            continue
        notes = transcriptions(n)
        for k, text in page_texts(p):
            ref = f"{n}.{k}"
            lines = [l for l in text.split("\n") if not BOILER.match(l.strip()) and l.strip() != str(k)]
            raw = "\n".join(lines).strip() or "(figure only — no text on this slide)"
            head, note = notes.get(ref, ("", ""))
            heading = head or raw.split("\n", 1)[0][:90]
            body = (f"Transcription (lecture page):\n{note}\n\n" if note else "") + f"Slide text (PDF, math may be garbled):\n{raw}"
            chunks.append({
                "id": f"slide-{ref}", "kind": "slides", "doc": title,
                "ref": ref, "title": f"Slide {ref} – {heading}", "text": body,
            })
        print(f"  deck {n}: {k} slides, {len(notes)} transcribed")
    return chunks


def build_sheets():
    chunks = []
    for rel, name in SHEETS:
        p = ROOT / rel
        if not p.exists():
            print("  missing", rel)
            continue
        for k, text in page_texts(p):
            if len(text) < 20:
                continue
            chunks.append({
                "id": f"sheet-{re.sub(r'[^a-z0-9]+', '-', name.lower())}-{k}", "kind": "sheets",
                "doc": name, "ref": f"page {k}", "title": f"{name}, page {k}", "text": text,
                "file": rel[len("pdfs/"):],
            })
    print(f"  {len(chunks)} sheet pages")
    return chunks


def build_books():
    chunks = []
    for rel, key, name in BOOKS:
        p = ROOT / rel
        if not p.exists():
            print("  missing", rel)
            continue
        t0 = time.time()
        n_pages = 0
        for k, text in page_texts(p):
            n_pages += 1
            if len(text) < 80:
                continue
            # split long pages into ~1800-character pieces on line breaks
            parts, cur = [], ""
            for line in text.split("\n"):
                if len(cur) + len(line) > 1800 and cur:
                    parts.append(cur)
                    cur = ""
                cur += line + "\n"
            if cur.strip():
                parts.append(cur)
            for j, part in enumerate(parts):
                chunks.append({
                    "id": f"book-{key}-{k}-{j}", "kind": "books", "doc": name,
                    "ref": f"p. {k}", "title": f"{name}, PDF page {k}", "text": part.strip(),
                })
        print(f"  {name}: {n_pages} pages in {time.time() - t0:.0f} s")
    return chunks


def main():
    want = set(sys.argv[1:]) or {"slides", "sheets", "books"}
    OUT.mkdir(parents=True, exist_ok=True)
    for kind, fn in (("slides", build_slides), ("sheets", build_sheets), ("books", build_books)):
        if kind not in want:
            continue
        print(kind)
        chunks = fn()
        (OUT / f"{kind}.json").write_text(json.dumps(chunks, ensure_ascii=False), encoding="utf-8")
        size = (OUT / f"{kind}.json").stat().st_size
        print(f"  -> data/knowledge/{kind}.json  {len(chunks)} chunks, {size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
