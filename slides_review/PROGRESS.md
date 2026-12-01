# Slide review — progress

Goal (user request): read the professor's slides (`slides/1.pdf … 8.pdf`) one by one, build the theory and the
professor's examples into the hub in slide order, and make every exercise use **only** equations from the slides.

Workflow per deck (resume at the first unchecked box):
1. Render: `python tools/render_deck.py <n> 4 780` (2×2 grids into slides_review/_render/) and read every slide visually.
2. Write the transcription to `slides_review/notes/deck<n>.md` (saved before anything else).
3. `python tools/export_slides.py <n>` → `public/slides/d<n>/*.webp` (original slide images).
4. Write `tools/lectures/L<n>.html`, then `python tools/build_lectures.py` (catalog entry is added first).
5. Check the exercises that use this deck against the slide equations; fix conflicts; log them below.

| Deck | Topic | Read | Notes | Images | Page | Exercises checked |
|---|---|---|---|---|---|---|
| 1 | Materials & Maxwell (39) | ✅ | ✅ | ✅ | ✅ lecture-1 | ✅ (no conflicts) |
| 2 | EM waves, polarization, lossy media (31) | ✅ | ✅ | ✅ | ✅ lecture-2 | ✅ Ex 2, 3b (fixed, see log) |
| 3 | Boundary conditions, Fresnel (20) | ✅ | ✅ | ✅ | ✅ lecture-3 | ✅ Ex 2, 3, 3b, 5 (see log) |
| 4 | Parallel-plate waveguide (26) | ✅ | ✅ | ✅ | ✅ lecture-4 | ✅ Ex 4 (+ Ex 7 H-field, Ex 3a J_s confirmed) |
| 5 | Rectangular waveguide (25) | ✅ | ✅ | ✅ | ✅ lecture-5 | ✅ Ex 6, 6-long, 7 (see log) |
| 6 | Antenna design 1 (48) | ✅ | ✅ | ✅ | ✅ lecture-6 | ✅ Ex 8, 8-guide, 10, 10-guide |
| 7 | Antenna design 2: impedance, arrays, links (44) | ✅ | ✅ | ✅ | ✅ lecture-7 | ✅ Ex 9, 9x, 11, 11-guide, 12, 12-guide |
| 8 | Finite dipoles, image theory, apertures (41) | ✅ | ✅ | ✅ | ✅ lecture-8 | ✅ Ex 13, 14 (both), 15 |

## Changes made to exercises (log)
- Deck 1: none needed (constants ε0, μ0 match slides 1.13 / 1.18).
- Deck 2:
  - Removed the non-slide *low-loss approximation* α ≈ (σ/2)√(μ/ε) → general α of slide 2.28 + δ = 1/α (2.31):
    `pages/exercise3_wire_grid_soil.html` (3b b note + summary row), `pages/foundations_2_interfaces_media.html`
    (regime table now = slide 2.29 cases; γ/Z_c line replaced by slide 2.27 form), `pages/field_theory_exam_guide_ex2_7.html`,
    `public/coach-data.js`, `public/coach-solve.js` (Ex 3b now computed line by line with slide 2.28). Result unchanged: δ ≈ 30.7 m.
  - Polarization named from the Jones vector as on slide 2.20 ((1, j) = left-hand) — coach Ex 2 updated.
  - μ ≈ μ0 justified by slide 2.26 (Ex 9 steel) — coach tip + Lecture 1 note updated.
  - Good-conductor impedance (1 + j)√(ωμ/2σ) removed from Foundations 2 — slide 3.6 uses Z = √(μ/(ε + σ/jω)) instead (confirmed in deck 3).
- Deck 3:
  - New tool `tools/slide_check.py`: inserts a "✓ Slide check" box (slides used, linked to the lecture page + list of
    content on the page that is NOT on the slides, marked "background only") into exercise pages. Run after every deck.
    Done for: exercise2_simulation, exercise3_wire_grid_soil, exercise_solution_live (3b), exercise5_interface, Exercise5_extended.
  - Policy: user's original pages keep non-slide extras (earlier instruction "do not remove anything") but they are labelled;
    the exam-facing parts (coach, line-by-line, the Ex 2–7 guide written by me) use slide equations only.
  - Coach Ex 5 rewritten: unit vectors p̂ → slide 3.13 components + E⊥k (slide 2.7) + BCs (slide 3.1); evanescent decay removed;
    Brewster in slide form tan⁻¹√(ε2/ε1) (3.19); power formula T = |t|²Z1/Z2 removed from coach Ex 2 (slide 3.3: amplitude only).
  - Ex 5 page: added "Slide method (exam form, slide 3.13)" box explaining the E_z sign in the exercise's axes.
  - Ex 2–7 guide: p̂ wording, evanescent decay and power-fraction output removed.
  - Lecture pages: each card has an anchor (#s3-13) and the hub links open the original slide directly.

- Deck 4:
  - Ex 4 matches slides 4.11/4.19/4.20 (cut-off, modes, TE0 does not exist). Coach Ex 4 now cites slides; "guide quantities"
    item (λg, v_p, Z_TE) replaced by the slide 4.20 field components; dispersion relation written as slide 4.19 (k_z).
  - Slide check box added to exercise4_simulation.html (group velocity twist marked as not on the slides).
  - λg, Z_TE, group velocity: not found in any deck's text layer — confirm visually in deck 5, then fix coach Ex 6/7.

- Deck 5:
  - Confirmed visually: Z_TE, guide wavelength λg, group/phase velocity in a guide are NOT on any slide (decks 1–5).
  - Cut-off is derived from slide 5.18 (k_z = 0); coach Ex 6/7 rewritten with slides 5.11/5.12/5.13/5.18/5.23/5.24, Z_TE/λg removed.
  - Ex 2–7 guide: "Guide quantities" row → slide 5.18 propagation condition; TE10 and parallel-plate calculators now show
    k_z (slides 4.19/5.18) instead of λg/Z_TE/v_p; attenuation in Np/m removed (slide: "attenuated wave").
  - Slide check boxes: exercise6_waveguide_modes, Exercise6_extended, exercise7_waveguide_mode (Z_TE/λg/v_g extras labelled).
  - Lecture 5 page includes the professor's examples 5.12, 5.13, 5.15 (a = 6 cm, b = 3 cm: 2.5 / 5 / 5.59 GHz), 5.16, 5.17 (WR-90).

- Deck 6:
  - Ex 8/10 use slide 6.36 (D0 = 4π/∫∫|F|² sinθ dθ dφ), 6.32 HPBW, 6.31 SLL, 6.38 G = ε_rad D, 6.24 far field ✓.
  - Ex 8 ambiguity documented everywhere (coach, line by line, slide-check boxes): slide 6.32 calls the full HPBW θ_−3dB;
    project keeps θ ≤ HPBW/2 = 5° (D0 ≈ 525, 27.2 dBi) and shows the literal alternative θ ≤ 10° (D0 ≈ 132, 21.2 dBi).
  - Kraus formula removed from coach Ex 8; "beam solid angle" kept only as a name for the slide 6.36 integral.
  - Slide check boxes: exercise8 (both pages), exercise10 (both pages).

- Deck 7:
  - **SLL limit corrected to the slide value −13.46 dB** (slide 7.23 formula/table; was −13.2/−13.26 dB textbook sinc value) in
    exercise11_linear_array_guide.html (body + twists via tools/twist_solutions|questions + inject_twists.py),
    field_theory_formula_symbol_reference.html, coach-data, coach-solve. N = 4 → −11.35 dB unchanged.
    Aperture (Ex 15 / Ex 8–15 guide) values left for deck 8.
  - Coach 9, 9x, 11, 12 rewritten with slides 7.3/7.4, 7.8–7.15, 7.17–7.28, 7.39–7.43 (α_f notation, a_e, slide θ for the double dipole).
  - Slide check boxes: Ex 9, double-dipole guide, Ex 11 (both), Ex 12 (both) — EIRP, fade margin, tapering labelled as not on slides.
  - Lecture 7 page includes the professor's satellite example (7.43: −85 dBm = 3.16 pW).

- Deck 8:
  - Ex 15: FNBW now shown as 28.65° (slide 8.14: 114.6°·λ/l) plus 28.96° exact (2 sin⁻¹(λ/l), slide 7.22 form); D0 via slide 8.31
    (π·Dx·Dy); HPBW 50.8°·λ/l (slide 8.14). Slide 8.14 typo noted: uniform HPBW printed 0.866 rad, correct 0.886 rad.
  - Corrected the deck-7 claim "tapering is not on the slides": tapered line sources ARE on slides 8.14/8.31 (Ex 11 twists,
    Ex 11 page, slide-check texts updated). SLL: discrete array −13.46 dB (7.23) vs continuous line source −13.2 dB (8.14).
  - Ex 8: added slide 8.31 measurement formula 38571/(HPBWx·HPBWy) ≈ 386 (25.9 dB) as a slide-based plausibility check
    supporting the half-angle cone (coach tip + slide-check boxes).
  - Coach 13/14/15 rewritten with slides 8.6–8.14, 8.21–8.24, 8.29, 8.31, 6.24, 7.40–7.43; phase-error criterion λ/16 removed;
    73 Ω attributed to the slide 8.13 plot; monopole 36.5 Ω labelled as not on slides.
  - Slide check boxes: Ex 13, Ex 14 (both), Ex 15.

## Final steps (after deck 8) — DONE
- ✅ Coach data (`public/coach-data.js`, `public/coach-solve.js`): non-slide items removed, slide numbers cited.
- ✅ Slide check boxes on all 41 non-lecture pages (23 exercises, 3 guides, 11 concepts, 4 references).
- ✅ Regression: 49/49 pages without JS errors, no diagram/canvas/input lost; Coach 23/23 exercise pages OK.
- ✅ `dist/FieldTheoryStudyHub.zip` rebuilt.

## 2026-10-11 — New Deck 1 (Part 1 — Maxwell's Equations, 58 slides, WS 2026/27)
- `slides/Field_theory Part_1 Maxwells Equations.pdf` copied to `slides/1.pdf`; old deck moved to `slides/old/1_WS2025-26.pdf`.
- `tools/lectures/L1.html` rewritten for all 58 slides (8 sections); slide images re-exported (`public/slides/d1`, 58 webp).
- `tools/remap_deck1.py`: 56 references to old Deck-1 numbers rewritten (lecture-terms/easy/examples/viz, slide_check, 4 page links).
- New: worked solutions 1.25 (Coulomb) and 1.34 (capacitor), visual 1.34, 7 new definitions, simple-words boxes for the new slides.
- All "In simple words" boxes (all lectures) expanded to paragraphs + an Example (204 boxes).
- Notes: `slides_review/notes/deck1.md` rewritten (new table, old→new mapping, what changed).
- 2026-10-11: every oblique-incidence figure of Lecture 3 (3.8–3.20) is now an interactive visual (`public/lecture-viz-oblique.js`):
  3-D plane of incidence / TE / TM (3.8–3.10), the slide 3.11 diagram with live E/H/k arrows and wave fronts, k-space (3.12),
  TM field map with all 9 components (3.13), r/t curves (3.14/3.15), critical angle (3.18), Brewster (3.19), |r|² plot (3.20).
  Each prints the slide equations with the current numbers (changed values highlighted) + a "What happens" explanation.

## 2026-10-12/13 — Book chapters (menu “Book”)
- New category `books` (menu “Book”, after Exercises) with 14 chapter pages built by `tools/build_books.py` from `tools/books/*.py`:
  Pozar 1 (P1), Collin 2 (C2), Born & Wolf 1 (BW1), Pozar 3 (P3), Collin 3 (C3), Balanis 1 (B1), 2 (B2), Pozar 14 (P14),
  Balanis 4 (B4), 6 (B6), 7 (B7), 12 (B12), 13 (B13), 17 (B17).
- Only chapters used by the slides were read; every example/problem on a slide topic is restated (own words, book number + page)
  and solved with slide formulas; non-slide content marked ⚠ (`beyond`). Numbers checked with numpy/scipy.
- Not used: Balanis Ch. 3 (vector potentials, not on the slides). Balanis PDF lacks pp. 334–384 (Ch. 6 problems missing).
- Findings: slide 8.14 HPBW constants (50.8, 73.2, 68.1) are closer to the exact values (50.76, 73.09, 68.12) than Balanis
  Table 7.1 (50.6, 73.4, 68.8); slide 8.31 D₀ = 4πab/λ² is 0.3 dB below the exact 3λ×2λ value (80.3 vs 75.4).
- Regression: 66/66 pages without JS errors, coach 26/26, scroll restore OK; all 198 slide anchors from book pages resolve.

## 2026-10-13 — Slide ↔ book links, Lecture 7/8 visuals, Pozar Ch. 2
- `public/lecture-books.js` (generated by build_books.py): 474 book examples/problems on 113 slides → "Practice from the books" box under each slide,
  "Book practice" panel + toggle in every lecture; book pages open the linked item from the URL hash (#pr-problem-4-47).
- `public/lecture-viz-antenna.js`: 9 new cause-and-effect visuals (7.4, 7.22, 7.28, 7.40, 8.12, 8.14, 8.24, 8.31, 8.39) with live slide equations;
  existing visuals (7.15, 7.29, 7.43, 8.9, 8.20, 8.29) unchanged. 8.39 horn curve uses Balanis (13-41) — marked as beyond the slides.
- New book page Pozar Ch. 2 (P2, transmission lines) as background for slide 6.38 / 7.2 mismatch — marked as mostly beyond the slides.
- Still missing (need files from the user): Exercise 1 sheet, official Exercise 13 sheet, complete Balanis PDF (pp. 334–384), old exams.
- Regression: 67/67 pages without JS errors, coach 26/26, scroll restore OK.
- Book menu serialized in slide order (numbers 1–15) with lecture-group headings (`GROUPS` in build_books.py, `group` field in
  catalog.json, `.side-sub` headings in public/shell.js); book codes (P1, B12 …) kept as tags and in the practice boxes.

## 2026-11-20 — New decks 2–5 (WS 2026/27), figures in every lecture, New Exercises #1–#5
- Professor’s new PDFs (`pdfs/new pdfs/`): Part 1 identical to the current `slides/1.pdf`; Parts 2–5 replace `slides/2–5.pdf`
  (old decks kept as `slides/old/<n>_WS2025-26.pdf`). Slide counts 31→32, 20→22, 26→23, 25→30.
- `tools/lectures/L2–L5.html` rewritten slide by slide; old→new mapping and the list of changes at the top of `slides_review/notes/deck2–5.md`.
- `tools/remap_decks_2_5.py`: 1 671 references to old slide numbers rewritten (coach, slide checks, learning aids, visuals, book pages, exercise pages).
  No reference pointed at a removed slide. Manual fixes: `lecture-viz-oblique.js` (preset/label literals), merged the two Lecture-4 “simple words” entries on 4.22.
- Figures: `tools/extract_figures.py` cuts every graph, sketch, photo and simulation plot out of decks 1–5 (85 figures on 83 slides) →
  `public/slides/figs/d<n>/`, `public/slide-figs.js`; the lecture template shows them inside each card (click = enlarge, “Figures” switch).
- New worked solutions 2.12, 3.10, 5.26, 5.30; new “simple words” boxes for the new slides (2.12, 2.31, 3.7–3.10, 3.14, 4.3, 4.6, 4.14/15/18, 4.21, 4.23, 5.4, 5.9, 5.17/18, 5.20, 5.22, 5.25–5.30).
- New menu section **New exercises** (category `newexercises`, numbers N1–N5): `tools/build_new_exercises.py` builds
  `pages/new_exercise1–5_*.html` from `tools/new_exercises/` — sheet pages + cut figures, one tab per task (slide-cited steps),
  explorers, twists, sheet notes, summary; slide-check boxes in `tools/slide_check.py`; Coach content in `public/coach-new.js`.
- PyMuPDF does not load on this PC (missing VC++ runtime) → `export_slides.py` / `render_deck.py` switched to pypdfium2.- 2026-11-20 (later): figures also cut for decks 6–8 (83 more: 33 / 29 / 21) — all 8 lectures now show their figures inline (168 in total, `public/slide-figs.js`). Checked: no broken images, interactive visuals of Lectures 7/8 unchanged.

## 2026-12-01 — Lecture 6 Optical waveguides, antenna lectures renumbered, New Exercise 6, website
- Professor's new “Part 6 Optical waveguides” (62 slides) = Lecture 6. Antenna decks 6/7/8 → 7/8/9 (`tools/remap_decks_6_8.py`:
  5 232 references in one pass, 237 files renamed; leftovers reviewed by hand — book example/equation numbers and values untouched).
  Chat/search regexes accept decks 1–9; chat system prompts list 9 parts; `slide_check.py` lists Lectures 1–9.
- `tools/lectures/L6.html` + 47 figures (`extract_figures.py`), 20 simple-words boxes, 24 terms, 7 worked examples; notes in `deck6.md`.
- New Exercise 6 (sheet #6, rectangular waveguides; the sheet's heading still says #5): TE20/TE02, TM11 from closed H loops,
  TE01 fields via Faraday, steak δ with the general α (good-conductor form would be wrong), PCB ε_r and σ, filled copper guide 3.46 dB/m.
  “Sheet resistance 1.72e-8 Ωm” is copper's resistivity; R_s = 0.0143 Ω.
- `part_5 ... (1).pdf` uploaded by the user is identical to the current Part 5 deck.
- Online version: GitHub Pages (`.github/workflows/deploy-pages.yml`, `scripts/build-static.js`).
- Regression: 74/74 pages without JS errors / failed requests / broken images, locally and in the static build; 1 228 slide anchors resolve.
