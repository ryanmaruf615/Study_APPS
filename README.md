# Field Theory Study Hub

All Field Theory study pages in one web app at **http://localhost:3030**: a dashboard that lists every page,
and a separate page for each exercise, guide, concept and reference sheet.

- 52 pages: the professor’s Lecture 1–9 slides, Exercises 2–15, three extra practice sheets (Ex 2 twisted questions, antenna-array exam exercise, supplementary a–g), two Interactive Exam Guides (Ex 2–7 and Ex 8–15), concepts numbered in reading order (Step 1 → 11), and formula / symbol references
- "Professor twist" questions with a **Full solution** window (full question + worked calculation)
- **Ask** — a button on every page: Claude answers from the professor’s slides only, through Claude Code signed in with your Claude subscription (no extra cost), or — without that — a free offline slide search. It sees the page, slide and tab you are on and the text you select (see *Ask Claude about the slides* below).
- Works **offline** (except the Claude answers). The only thing loaded from the internet is a web font; without internet a normal font is used instead.
- The only requirement is **Node.js** (`node_modules/` in the zip only holds the SDK for the optional paid AI mode).

---

## 1. Set it up on a new PC (Windows, 5 minutes)

### Step 1 — Install Node.js (only once per PC)

1. Go to **https://nodejs.org** and download the **LTS** version (the left/green button).
2. Run the installer and click *Next* through it — the default options are fine.
3. Check: open *PowerShell* or *Command Prompt* and type `node -v`. It should print a version such as `v22.x.x` (any version **18 or newer** works).

### Step 2 — Unzip the project

1. Copy `FieldTheoryStudyHub.zip` to the new PC.
2. Right-click it → **Extract All…** and pick a **permanent** location, e.g. `C:\Users\<you>\Documents\FieldTheoryStudyHub`.

> Do **not** run it from inside the zip file, and do not use the *Downloads* or *Temp* folder if you clean those —
> the autostart remembers this exact folder. If you move the folder later, just run Step 3 again.

### Step 3 — Install the autostart (only once)

Open the extracted folder and **double-click `INSTALL (start automatically).bat`**.

It will:

1. check that Node.js is installed (if not, it opens the download page),
2. add a shortcut to your Windows *Startup* folder so the hub starts **hidden, in the background, every time you log in**,
3. start the hub right now and open **http://localhost:3030** in your browser.

> If Windows shows *"Windows protected your PC"* (SmartScreen), click **More info → Run anyway**.
> The file is a plain text script — you can open it with Notepad to see what it does.

### Step 4 — Use it

Type **`localhost:3030`** in any browser, any time. Tip: bookmark it.
After a restart of the PC it is available again automatically — you do not have to start anything.

---

## 2. The buttons in the folder

| Double-click | What it does |
| --- | --- |
| `INSTALL (start automatically).bat` | One-time setup: autostart at every login + start now + open the browser. A hidden watchdog (`scripts/keep-running.ps1`) restarts the server within ~5 s if it ever stops or crashes; `STOP server.bat` ends the watchdog too |
| `STOP server.bat` | Stops the hub (it starts again at the next login) |
| `UNINSTALL autostart.bat` | Removes the autostart and stops the hub. Your files stay. |
| `SETUP Claude answers (free with your Claude plan).bat` | One-time: installs Claude Code and signs it in with your Claude subscription, so the **Ask** window writes answers from the slides (no extra cost) |
| `RUN once (window).bat` | Runs the hub only while that black window is open (no autostart). Close the window to stop. |

The same actions from a terminal opened in the project folder:

```bash
npm run autostart:install
```

```bash
npm run stop
```

```bash
npm run autostart:remove
```

```bash
npm start
```

---

## 3. Using the app

**Layout** — two parts on every screen: the **menu on the left** (Overview + every section — Lecture slides,
New exercises, Exercises, Book, Exam guides, Concepts, Reference — click a heading to open/close it; the page you are on is highlighted)
and the **view on the right**. The light / dark button sits next to “Field Theory” at the top of the menu (dark is
the default). At the bottom of the menu, **Continue** opens the page you had open before. On a phone the menu slides in from the ☰ button.

**Overview (`/`)**
- gradient tiles: lecture decks, exercises, pages opened, concept steps read (click a tile to show that section)
- "Continue where you left off" (recently opened pages) and "Your progress" (pages opened per section)
- all pages with section chips and a search box that searches the **full text** of every page — press `/` to jump to it

**Page viewer (`/page/<name>`)**

| Key | Action |
| --- | --- |
| `[` / `]` | previous / next page |
| `M` | show / hide the menu |
| `F` | focus mode (hide the menu and the top bar) |
| `+` / `-` / `0` | zoom the page in / out / back to 100 % (or the − 100 % + buttons in the top bar; the zoom is remembered) |
| `C` | open / close the Study Coach (exercise pages) |
| `A` | open / close the Slide search (every page, also the dashboard) |
| `H` | back to the dashboard |
| `Esc` | close menu / window |

**Professor’s Lecture Slides** — the first section of the dashboard: Lecture 1–9, one page per slide deck
(all 293 slides), slide by slide in the professor’s order. Every slide is a card with its equations written out, the
professor’s examples are marked *Example*, and **Original slide** shows the real slide image (or **Show all original
slides** at the top). Each lecture ends with “Where this lecture is used in the exercises”.

**3D models** — 131 slides have a **3D model** panel directly under the slide’s figure (click **▶ Open 3D model**).
There are 14 models (table below); each slide opens its model with that slide’s settings — e.g. 3.5 with a PEC,
3.21 at the Brewster angle, 2.20 with right-hand circular polarization, 4.22 with TM0 = TEM (list: `PLACES` in
`public/v3d/index.js`). Drag to rotate,
right-drag to move, scroll to zoom, sliders for the parameters of the slide's equations, ❚❚ Pause / ⟲ Reset view,
and the slide equations with your current numbers below. They run offline (three.js is in `public/vendor/three/`);
only one model runs at a time. The **3D models** switch in the top bar hides them.

| Main slide (also on related slides) | 3D model |
| --- | --- |
| 1.53 | Ampère’s law — H around a current, H = I/(2πr) |
| 2.10 | TEM plane wave — E, H, S and the planes of constant phase (f, εr) |
| 2.21 | Polarization from the Jones vector — linear / circular / elliptical presets |
| 2.30 | Lossy medium — α, β (slide 2.28), skin depth δ; glass, soil, sea water, copper |
| 3.4 | Normal incidence — r, t, standing wave, dielectric or PEC |
| 3.19 | Oblique incidence — Snell, rTE/rTM, tTE/tTM, Brewster and critical angle |
| 4.16 | Parallel-plate waveguide — TEm / TMm fields, cut-off, kz |
| 5.14 | Rectangular waveguide — TEmn / TMmn E-field, cut-off table |
| 7.45 | Hertzian dipole — 3D pattern + radiated E-field, D0 and HPBW |
| 8.28 | Linear phased array — N, d, α, beam steering, grating lobes |
| 8.31 | 2D phased array — steering in θ and φ |
| 9.8 | Finite dipole — pattern and current vs. length (matches slide 9.10) |
| 9.20 | Dipole above ground — image theory, pattern vs. height |
| 9.35 | Rectangular aperture — uniform vs. TE10, HPBW, D0 (slide 9.31) |

**3D slide sketches** — besides the field models, some slides open a 3D copy of the slide’s own sketch (same arrows,
labels and colours: E blue, H red, k white), adjustable: field lines / arrows of + and − charges (Fig. 1.26 / 1.27),
capacitor with a dielectric — free and bound charges (Fig. 1.30 / 1.34), closed flux lines with a movable closed surface
(Fig. 1.40) and the induced voltage in a loop (Fig. 1.48), TEM wave with E and H sheets (Fig. 2.9 / 2.10), normal incidence (3.1–3.6), oblique incidence TE/TM with
φi, φr, φt and the plane of incidence (3.11–3.22), parallel plates — E between the plates (Fig. 4.5) and the bouncing
plane wave with k = kx + kz (Fig. 4.9 / 4.11), rectangular guide a × b with the m, n half-waves (Fig. 5.6 / 5.13), spherical surface element dA (Fig. 7.16),
Hertzian dipole with r, θ, φ and E, H, k at P (Fig. 7.41), two dipoles with R1, R2 (Fig. 8.8), array of N dipoles
(Fig. 8.17), dipole above a perfect ground with direct / reflected wave and image (Fig. 9.18 / 9.19), aperture a × b
with I(x), I(y) (Fig. 9.27 / 9.28).
These files start with `f` in `public/v3d/scenes/`; on such slides the sketch comes first, the field model below it.

A new model = one file in `public/v3d/scenes/` + one line in `SCENES` and the slides in `PLACES` of `public/v3d/index.js`
(`public/v3d/engine.js` has the shared helpers). A model that fails to load only shows a message in its own panel.

**Figures** — every graph, sketch, photo and simulation plot of the slides (all 8 decks, 168 figures) is shown inside its slide card, under
the transcribed text; click a figure to enlarge it, the **Figures** switch in the top bar hides them.

**New exercises** (menu “New exercises”, right after the lecture slides) — the professor’s WS 2026/27 sheets #1–#7
(vector calculus, Maxwell’s equations, plane waves, interfaces, parallel-plate and rectangular waveguides, optical waveguides). Each page shows the sheet itself,
one tab per task solved step by step with the slide equations (every “slide x.y” is a link), explorers, twists with solutions,
notes on the sheet and a summary; the Study Coach works on #1–#5.

**Learning aids on the lecture pages** — under many slides an **In simple words** box explains the slide in plain
language: a few short paragraphs plus a yellow **Example** (an everyday picture or a small number example) — 204 slides; every key term in the text is underlined with dots — hover or tap it for an easy definition
(117 terms, each with the slide it comes from), and **Definitions** in the top bar opens the list of all terms of that
lecture. **31 interactive visuals** (sliders and animations) sit under the key slides — in Lecture 3 every oblique-incidence figure (3.8–3.20) is interactive and prints the slide equations with your current numbers (values that just changed light up yellow) plus a “What happens” explanation: capacitor with a dielectric, plane wave with E × H = S,
polarization, lossy decay and skin depth, standing waves, Fresnel/Brewster/critical angle, waveguide modes and the
dispersion diagram, field regions, beamwidths, cone directivity, double dipole, phased-array beam steering, link budget,
finite dipoles, image theory and apertures. The switches **Simple words** and **Visuals** in the top bar hide them.
**Worked solutions** — every professor example (and every derivation where the slide jumps to the result) has a
yellow *Worked solution* box with the task, numbered steps (each with the reason and the slide it uses) and the
result — 29 in total; **Examples** in the top bar lists them per lecture.
Content: `public/lecture-examples.js`, `public/lecture-easy.js`, `public/lecture-terms.js`, `public/lecture-viz.js` (logic in `public/lecture-learn.js`).

**Slide check** — every exercise page (and the concept pages and guides) starts with a green *Slide check* box: the
slides the solution uses (each number links straight to that slide, e.g. `/page/lecture-8#s8-23`) and, in an amber box,
anything on the page that is **not** on the slides (kept only as background — do not use it as the exam method).
The Study Coach (theories, tips, line-by-line solutions) uses only slide equations and cites the slide numbers.

**Study Coach** — every exercise page has a round **Coach** button at the bottom right. It opens a small window
on the same page with five tabs: **1 · Theories** (every formula and law the exercise needs), **2 · Tips & tricks**
(shortcuts, sanity checks and exam traps marked with **!**) and **3 · How to think** (the step-by-step way to attack the
problem, so you can also solve a changed question) and **4 · Line by line** (the exercise solved one line at a
time: each calculation followed by an explanation of why that line is done) and **5 · Slide maths** (the professor’s
own example calculations from the slides that use the same maths as the exercise, grouped by topic — question,
step-by-step solution, result, why it matches, and a link to the slide; matching list in `public/coach-examples.js`). Drag the window by its title bar, resize it from the corner, close it
with ✕ or `Esc`. The content lives in `public/coach-data.js` and `public/coach-solve.js` (one entry per exercise number) — edit it to add your own notes.

**Twist questions** — on the exercise pages every professor-twist card has a **Full solution ⤢** button. It opens a
large, scrollable window in the same tab: the full question with the twist on top, then the step-by-step solution.
Use ← / → to move between twists and `Esc` to close.

**Extra practice sheets** (in the Exercises section) — **Exercise 2 — Twisted Practice Questions** (6 questions,
listed under Exercise 2), **Antenna Array — Exam Exercise** (N = 4 phased array, with a polar-plot explorer, listed
after Exercise 11) and **Supplementary Exercises a–g** (waves, interfaces, waveguides, after Exercise 15). Each is solved
step by step with the slide formulas and has a *Slide check of the sheet* where the sheet’s own answer is wrong or uses
a formula that is not on the slides (Q4/Q6 of the twisted sheet, the HPBW of the array sheet). The Coach works on all
three (numbers `2`, `Arr`, `S`).

**Back button keeps your place** — going back to the dashboard returns to the same spot in the list (the page you
came from flashes briefly), and going back to an exercise page returns to where you were reading on it. The
**Dashboard** button and the `H` key do the same.

**Useful URLs**

- `http://localhost:3030/` — dashboard
- `http://localhost:3030/page/exercise-4` — one page inside the viewer
- `http://localhost:3030/raw/exercise-4` — the same page alone (good for printing)
- `http://localhost:3030/health` — shows `{"ok":true, ...}` when the server is running

### Ask Claude about the slides (the **Ask** button) — no extra cost

A round **Ask** button sits at the bottom right of every page — the dashboard, every page in the viewer (next to
**Coach** on exercise pages) and pages opened on their own. Press `A` to open or close it.

**Cheat sheet** (menu “Cheat sheet”, after the new exercises) — a start page (what the material contains, the professor’s
task patterns counted over all sheets, reused tasks, his wording decoded, priorities, exam-hall guide, roadmap) and one page per
lecture: every topic in the A–L format (simple words, exam definition, concept, key points, example, visual, memory hook,
exam question with folded answer, common mistake, professor’s trick), a mind map, side-by-side tables, the sheet tasks, a daily
revision sheet, rapid-fire questions, ✓/⚑ topic marks and day 1/2/4/7/14/30 revision ticks (saved in the browser).
PDFs: one per page and `FTO-Master-Cheat-Sheet.pdf` (all answers unfolded, bookmarks). Build: `python tools/build_cheatsheet.py`
(content in `tools/cheatsheet/start.py`, `ch1.py` … `ch9.py`; PDFs need node + playwright), then `python tools/fix_notation.py`.

**Claude answers (with your Claude subscription).** When Claude Code is set up on this PC, the window is
**Ask Claude · slides only**: Claude answers your question **only from the professor’s slides**. The hub hands it the
slides that match your question and the slide you are on / the text you select, and Claude can look up any other slide
itself (it can read the 9 slide transcriptions and nothing else — no files, no web, no tools that change anything).
Every answer lists **Slides cited in the answer** as links; follow-up questions keep the conversation. An answer takes
about 10–30 s. Untick **Claude answer** under the input box to just list matching slides instead.

*Setup, once per PC:* double-click **`SETUP Claude answers (free with your Claude plan).bat`**. It installs Claude Code
(Anthropic’s official tool) and opens the browser to sign in — sign in with your **Claude subscription** (Pro/Max).
Questions then count against your plan’s normal usage — no API credits, nothing extra is charged. To be safe the hub:
removes any API key from Claude Code’s environment, refuses to answer unless `claude auth status` shows a
`claude.ai` subscription login, and has the pay-per-use API mode switched off. (If you ever turn on paid *extra usage*
in your Claude account settings, leave it off to keep it free.)

**Slide search (no AI).** Without Claude Code, or with **Claude answer** unticked:

- **Only the professor’s slides.** Type a topic, a formula name or a question. You get the matching slides of all
  9 lectures (360 slides, each with its clean transcription) with your words highlighted, and two links per slide:
  **Open slide** (the slide card on its lecture page) and **Original slide (PDF)**.
- **It knows where you are.** It looks at the page, the slide or section in view (the bar under the title shows it),
  the open tab and the text you selected (shown above the input box — ✕ removes it). Ask “explain this slide” or
  “more about this” and it searches for the slide in view or your selection; the slide you are on is shown first (📍).
- **Free and offline:** no AI, no account, no key, no internet. **+** clears the list.

The older pay-per-use Claude **API** mode is still in the code but switched off; it only works if the hub is started
with the environment variable `FT_ENABLE_PAID_API=1` and a key — never by accident.

**Rebuilding the knowledge base** (only after slides, sheets or books change): `pip install pypdfium2`, then
`python tools/build_knowledge.py` — it writes `data/knowledge/slides.json`, `sheets.json` and `books.json`
(the hub pages are indexed live). Restart the hub afterwards (`STOP server.bat`, then `INSTALL …bat`).

---

### Backup on GitHub (private)

The project is stored in the **private** repository `github.com/ryanmaruf615/Study_APPS` (branch `main`).
After changes, double-click **`scripts\upload-to-github.bat`** — it commits everything and pushes it (the GitHub
sign-in is remembered). Not uploaded (see `.gitignore`): `node_modules/` (run `npm install` after cloning), `logs/`,
the local chat settings and `slides_review/_render/`. Keep the repository private: it contains the textbooks and the
professor's slides.

### Online version (GitHub Pages) — open it from anywhere, share it with friends

Every push to `main` builds a static copy of the hub and publishes it with GitHub Pages
(`.github/workflows/deploy-pages.yml` runs `node scripts/build-static.js`). The address is
**`https://ryanmaruf615.github.io/Study_APPS/`**.

- **Turn it on once:** repository **Settings → Pages → Build and deployment → Source: GitHub Actions**.
  GitHub Pages for a *private* repository needs a paid plan (GitHub Pro); on the free plan the repository has to be public.
- **What works online:** dashboard, search, every page, slides, exercises, the **Ask** button in its free *slide search* mode,
  and the slide / exercise-sheet PDFs.
- **What does not:** Claude answers in the chat (they need this PC's server and your key). Use the local hub for those.
- **Not published:** the textbook PDFs in `Folder/` and their text (`data/knowledge/books.json`).
- **Anyone with the link can open the site**, even when the repository itself is private.
- Try the online build locally: `npm run build:static`, then open the files in `dist/` through any static web server.

---

## 4. Troubleshooting

| Problem | Fix |
| --- | --- |
| Browser says *"This site can't be reached"* | Double-click `INSTALL (start automatically).bat` again (it starts the server if it is not running). Or use `RUN once (window).bat` and read the message in the window. |
| `node` is not recognized | Node.js is not installed or the PC was not restarted after installing it. Install it (Step 1), then sign out and in again. |
| *Port 3030 is already in use* | The hub is probably already running — just open http://localhost:3030. If another program uses port 3030, stop that program, or run the hub on another port for one session: `set PORT=3031 && node server.js` in a Command Prompt in the project folder. |
| Hub does not start after a reboot | Check that `Field Theory Study Hub` exists in the Startup folder (press `Win + R`, type `shell:startup`, Enter). If not, run the INSTALL file again. Also check that the project folder was not moved or deleted. |
| You moved the project folder | Run `INSTALL (start automatically).bat` from the new location — it overwrites the old shortcut. |
| Something looks wrong / an error | Open `logs\server.log` in the project folder — the server writes its messages there. |
| PowerShell says *running scripts is disabled* | Use the `.bat` files — they already start PowerShell with permission for these scripts only. Nothing in the system settings is changed. |
| Firewall pop-up for Node.js | Not needed: the hub only listens on your own PC (`localhost`). You can click *Cancel*. |
| Ask window says *Claude Code is not signed in* / *not installed* | Double-click `SETUP Claude answers (free with your Claude plan).bat` and sign in with your Claude subscription. Until then the window works as slide search. |
| Ask window says Claude Code is signed in with something *billed per use* | In a terminal: `claude auth logout`, then run the SETUP file again and choose your Claude subscription (not “Anthropic Console”). |
| Slide search finds nothing | Use the words the slides use (“cut-off frequency”, “Snell”, “array factor”). If it says the server answered an error, restart the hub (`STOP server.bat`, then `INSTALL …bat`). |

---

## 5. macOS / Linux (optional)

1. Install Node.js 18+ from https://nodejs.org (or with your package manager).
2. Unzip the project, open a terminal in the folder and run:

```bash
node server.js
```

3. Open http://localhost:3030. Stop with `Ctrl + C`.

To start it automatically at login on Linux, add this line with `crontab -e` (replace the path):

```bash
@reboot cd /path/to/FieldTheoryStudyHub && /usr/bin/node server.js >> logs/server.log 2>&1
```

On macOS the simplest option is to add a small *Automator* app or a Login Item that runs the same command.

---

## 6. What is inside the folder

| Path | What it is |
| --- | --- |
| `pages/` | All study pages (HTML) that the hub shows |
| `catalog.json` | Title, category, number, description and order of every page on the dashboard |
| `server.js` | The web server (port 3030). Also serves the course PDFs at `/files/…` so chat answers can link to a slide or book page |
| `public/` | Dashboard (`index.html`), page viewer (`viewer.html`), styles and shared JS; `chat.js` is the Slide search window |
| `chat/` | `knowledge.js` = the slide search; `claude-code.js` = Claude answers through Claude Code (your subscription); `chat-server.js` = the API (the paid API mode inside is switched off) |
| `data/claude-chat/` | Created automatically: the folder Claude Code works in, holding only the slide transcriptions it may read |
| `data/knowledge/` | The search index (`slides.json` is used by the slide search), built by `tools/build_knowledge.py` |
| `node_modules/`, `package.json` | The Claude SDK — only for the optional paid AI mode |
| `Folder/` | Textbook PDFs (Balanis, Collin) |
| `scripts/` | Autostart install / remove and stop scripts used by the `.bat` files |
| `tools/` | Python helpers used to build pages and the twist-solution windows (only needed for editing) |
| `contex/` | The original HTML files the hub was built from (backup, not used by the server) |
| `pdfs/` | The exercise sheets (PDF) used to check the questions |
| `logs/server.log` | Server output when running in the background (created automatically) |

### Adding or changing pages

1. Add an entry to `catalog.json` first (file name, slug, category, number, title, description).
2. Then put the `.html` file in `pages/`.

A file in `pages/` without a catalog entry is listed under **Other**. Changes appear within a few seconds,
no restart needed — just reload the browser.

### Lecture slides and slide checks

| Command | What it does |
| --- | --- |
| `python tools/export_slides.py 1 2 3` | Renders `slides/<n>.pdf` into `public/slides/d<n>/*.webp` (the “Original slide” images) |
| `python tools/build_lectures.py` | Builds the lecture pages from `tools/lectures/L<n>.html` (+ `template.html`) and adds them to `catalog.json` |
| `python tools/slide_check.py` | Inserts / refreshes the “Slide check” boxes (data in the `CHECKS` table of the script) |
| `python tools/build_official_pages.py` | Builds the official-question pages and the extra practice sheets from `tools/official/*.html` and adds them to `catalog.json` — afterwards run `inject_twists.py`, `fix_notation.py` and `slide_check.py` |
| `python tools/fix_notation.py` | Converts arrow/hat/underline notation (S⃗, r̂, k̲) into marks that every font can draw (run after editing pages) |
| `python tools/render_deck.py <n>` | Renders a deck as 2×2 grids into `slides_review/_render/` for reading |
| `python tools/extract_figures.py [deck …] [--sheet]` | Cuts the figures out of the slides (crop boxes in the script) → `public/slides/figs/`, `public/slide-figs.js`; `--sheet` writes a contact sheet to check the crops |
| `python tools/build_new_exercises.py` | Builds the five “New exercises” pages from `tools/new_exercises/` (+ sheet images from `pdfs/new pdfs/`) and adds them to `catalog.json` — afterwards run `slide_check.py` and `fix_notation.py` |

The slide tools use **pypdfium2** (`pip install pypdfium2 pillow`) — it needs no Visual C++ runtime.

**New Deck 6 + renumbering (2026-12-01):** the professor’s WS 2026/27 “Part 6 Optical waveguides” (62 slides) is now
Lecture 6 (`slides/6.pdf`, `tools/lectures/L6.html`, notes in `slides_review/notes/deck6.md`). The three antenna decks moved up
by one — old Lectures 6, 7, 8 are now **Lectures 7, 8, 9** (slide 6.45 → 7.45, 8.31 → 9.31). `python tools/remap_decks_6_8.py`
rewrote every reference in one pass (slide keys, prose, anchors, slugs, figure / 3-D scene ids, chat-knowledge ids) and renamed
the files; `--dry --leftovers` lists numbers it left alone for checking. New sheet #6 (rectangular waveguides) = New Exercise 6.

**New Decks 2–5 (2026-11-20):** the professor’s WS 2026/27 “Part 2–5” PDFs replaced decks 2–5 (old ones in `slides/old/`);
`python tools/remap_decks_2_5.py` rewrote every old slide number (mapping at the top of `slides_review/notes/deck2–5.md`).

**New Deck 1 (2026-10-11):** the professor’s “Field_theory Part_1 Maxwells Equations.pdf” (58 slides, WS 2026/27)
replaced the old 39-slide Deck 1 (kept in `slides/old/1_WS2025-26.pdf`). `slides/1.pdf` is a copy of the new file;
`python tools/remap_deck1.py` rewrote every old Deck-1 slide number in the project (mapping in `slides_review/notes/deck1.md`).

### Book chapters (menu “Book”)

The **Book** section has one page per textbook chapter that the slides use (books in `books/`):
numbered 1–15 in the order of the slides and grouped under the lectures that use them:
Lectures 1–3: Pozar 1, Collin 2, Born & Wolf 1 · Lectures 4–5: Pozar 3, Collin 3 · Lectures 7–8: Balanis 1, 2, Pozar 2 ·
Lecture 8: Balanis 6, Pozar 14, Balanis 17 · Lecture 9: Balanis 4, 7, 12, 13. The order and the group headings come from
`GROUPS` in `tools/build_books.py` (each page keeps its book code, e.g. B12, as a tag).
Each page has five tabs — *Map to slides* (book sections → slide numbers and exercises), *What the book adds*,
*Examples*, *Problems* and *Not on the slides*. Examples and problems are restated in our own words (book number and
printed page kept) and solved step by step with the professor’s slide formulas; anything beyond the slides is marked ⚠.

| Command | What it does |
| --- | --- |
| `python tools/build_books.py` | Builds every chapter page from `tools/books/<book>_ch<n>.py` (order and groups in `GROUPS` in the script) and adds them to `catalog.json` — afterwards run `python tools/fix_notation.py` |

`build_books.py` also writes `public/lecture-books.js`: for every slide, the book examples/problems that use it. The lecture pages
show them as a **Practice from the books** box under each slide (plus a “Book practice” list at the top and an on/off switch).


A chapter module defines `META` (file, slug, number, title, lede, optional `no_examples` / `no_problems` / `ex_intro` texts),
`SECTIONS`, `NOTATION`, `TOPICS`, `EXAMPLES`, `PROBLEMS` and `SKIPPED`. In the texts `x^{2}` becomes a superscript,
`k_z` / `S_{av}` a subscript and `∫_{a}^{b}` integral limits. Page numbers are the printed book pages.
Note: the Balanis PDF lacks printed pp. 334–384 (end of Ch. 6 incl. its problems), so Ch. 6 has examples only.

**Interactive visuals.** `public/lecture-viz.js` (base visuals + shared kit), `public/lecture-viz-oblique.js` (Lecture 3 oblique incidence)
and `public/lecture-viz-antenna.js` (Lectures 8–9: short-dipole efficiency 8.4, linear array 8.22, phased array 8.28, effective aperture 8.40,
finite dipole 9.12, line-source tapers 9.14, ground plane / monopole 9.24, rectangular aperture 9.31, horn curves 9.39). Each shows the slide
equations with live numbers (changed values light up) and a “What happens” explanation. After editing `tools/lectures/template.html`
run `python tools/build_lectures.py` and `python tools/fix_notation.py`.

`slides_review/notes/deck<n>.md` holds the slide-by-slide transcription of every deck and the list of changes;
`slides_review/PROGRESS.md` is the overall log.

### Editing twist solutions

The worked solutions live in `tools/twist_solutions/<page>.js` and the full questions in
`tools/twist_questions/<page>.js`. After editing, re-insert them into the pages (needs Python 3):

```bash
python tools/inject_twists.py
```

The script only replaces the block between the `TWIST-MODAL` markers before `</body>`; the rest of each page is untouched.
