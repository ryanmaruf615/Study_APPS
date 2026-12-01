# WS 2026/27 (2026-12-01) — Part 6 Optical waveguides, 62 slides
New deck = `slides/6.pdf` (copy of `pdfs/new pdfs/Field_theory Part_6 Optical waveguides.pdf`). Transcription: `tools/lectures/L6.html`.
Before this deck the hub's Lectures 6–8 were the antenna decks; they are now Lectures 7–9 (`tools/remap_decks_6_8.py`,
old deck-6 notes are in `deck7.md`, old deck 7 in `deck8.md`, old deck 8 in `deck9.md`).

Sections: 6.1–6.9 optical system, attenuation of glass · 6.10–6.15 history, research · 6.16–6.20 fibre types, why thin ·
6.21–6.29 slab (film) waveguide · 6.30–6.33 attenuation · 6.34–6.41 dispersion, NA, modal dispersion, bandwidth/capacity ·
6.42–6.52 single-mode fibre, MFD, waveguide/material/chromatic dispersion · 6.53–6.56 dispersion compensation · 6.57–6.62 multiplexing.

Checked numbers / slide misprints:
- 6.8: 520 dB/km ⇒ 10^−52 after 1 km (slide: “five billionths” = 10^−45; same message). 6.9: 0.2 dB/km ⇒ 95.5 %.
- 6.25: decay constant printed “a = √(β² − k0²n2²)” (= α with n2 = n_s); lower region printed D·e^{α(x − h/2)}, must be α(x + h/2).
- 6.26: h = 15 µm, λ = 0.8 µm, n_c = 1.49, n_s = 1.485 ⇒ k_x ≤ 0.958 µm⁻¹, crossings at k_x = 0.184, 0.367, 0.547, 0.724, 0.889 µm⁻¹
  ⇒ 5 TE modes (3 even, 2 odd); 6.27 draws modes 0–3 only (mode 4 close to cut-off).
- 6.29: printed V = hk0(n_c² − n_s²) — the square root is missing: V = hk0√(n_c² − n_s²) = 14.37, V/π = 4.57 ⇒ 5 modes (matches 6.26).
- 6.36: second line printed “n_a sin(n_a) = n_c cos(φ_k)” — must be n_a sin(α_k).
- 6.42: λ_c = 2π·4.5 µm·0.13/2.405 = 1.53 µm (slide ≈ 1.52 µm; datasheet 1.4 ± 0.05 µm). “λ_c <” on the slide: single-mode for λ > λ_c.
- 6.61: 0.8 nm at 1550 nm = 99.9 GHz.
