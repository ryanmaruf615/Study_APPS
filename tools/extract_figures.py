"""Cut every graph, sketch, photo and simulation plot out of the professor's slides (slides/<n>.pdf)
so the lecture pages can show them inline, directly inside the slide card.

usage: python tools/extract_figures.py [deck ...]      (default: every deck listed in FIGS)
       python tools/extract_figures.py --sheet 3       (also writes a contact sheet to slides_review/_render/figs_d3.png)

Writes  public/slides/figs/d<n>/<n>-<slide>-<k>.webp   and   public/slide-figs.js (window.SLIDE_FIGS).
Crop boxes are fractions of the slide (x0, y0, x1, y1), read off the rendered slides by eye.
Tables that are already typed out as HTML in the lecture page and pure-equation slides are not listed.
Uses pypdfium2 (pip install pypdfium2 pillow)."""
import json, os, sys, glob
import pypdfium2 as pdfium
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RENDER_W = 2200          # px width of the full slide before cropping (sharp on hi-dpi screens)
MAX_W = 1100             # stored figure width cap

# slide -> list of (x0, y0, x1, y1, caption)
FIGS = {
    # ---------------- Deck 1 — Maxwell's equations ----------------
    '1.5':  [(0.02, 0.155, 0.975, 0.655, 'Electromagnetic spectrum: wavelength (m) and frequency (Hz) from radio to X-ray')],
    '1.8':  [(0.04, 0.24, 0.975, 0.80, 'Mobile communication generations 1G → 6G (1980–2040)')],
    '1.9':  [(0.03, 0.145, 0.945, 0.80, 'Mobile network, IoT and Industry 4.0 connected by optical fibre')],
    '1.10': [(0.03, 0.16, 0.64, 0.865, 'Submarine cable network 2025 (≈ 600 cable links)')],
    '1.15': [(0.26, 0.31, 0.70, 0.89, 'Scalar field: temperature map')],
    '1.16': [(0.24, 0.31, 0.70, 0.89, 'Vector field: wind map')],
    '1.21': [(0.67, 0.28, 0.955, 0.83, 'James Clerk Maxwell (1831–1879)')],
    '1.26': [(0.09, 0.50, 0.93, 0.865, 'Field lines (left) and field vectors (right) between + and − charge')],
    '1.27': [(0.12, 0.39, 0.87, 0.835, 'Small charge vs. large charge: more field lines drawn')],
    '1.28': [(0.27, 0.32, 0.69, 0.605, 'Electric flux through an area A')],
    '1.30': [(0.06, 0.415, 0.89, 0.69, 'Dipoles in a material without (E = 0) and with (E ≠ 0) an applied field')],
    '1.34': [(0.03, 0.155, 0.72, 0.475, 'Parallel-plate capacitor with free charges on the plates and bound charges in the dielectric')],
    '1.35': [(0.13, 0.425, 0.92, 0.72, 'Charge from (1) the closed surface integral of D and (2) the volume integral of ρ')],
    '1.36': [(0.055, 0.46, 0.97, 0.73, 'Parallel-plate capacitor (D = Q/A) and single charge (D = Q/4πr²)')],
    '1.40': [(0.13, 0.34, 0.89, 0.80, 'Closed magnetic flux lines: net flux through any closed surface is zero')],
    '1.41': [(0.28, 0.33, 0.69, 0.55, 'Magnetic flux through an area A')],
    '1.42': [(0.055, 0.28, 0.935, 0.57, 'Magnetic dipoles: random (H = 0) and aligned (H ≠ 0)')],
    '1.48': [(0.12, 0.16, 0.38, 0.46, 'Changing flux B through a loop induces the voltage V')],
    '1.51': [(0.045, 0.38, 0.94, 0.765,'Current I through the cross-section A of a conductor')],
    '1.52': [(0.06, 0.32, 0.59, 0.71, 'Conduction current: free charges moving in a conductor')],
    '1.53': [(0.035, 0.175, 0.40, 0.58, 'A current I surrounded by its magnetic field H')],
    '1.54': [(0.025, 0.37, 0.765, 0.635, 'Displacement current: bound charges move when the field changes')],
    # ---------------- Deck 2 — Plane waves ----------------
    '2.9':  [(0.075, 0.34, 0.935, 0.85, 'TEM wave: textbook picture (E ∥ x, H ∥ y) and general case (E, H with x- and y-components)')],
    '2.10': [(0.22, 0.33, 0.745, 0.825, 'TEM wave: planes of constant phase, infinite in all directions')],
    '2.14': [(0.055, 0.13, 0.435, 0.56, 'Wavelength λ = distance between neighbouring planes of equal phase')],
    '2.17': [(0.165, 0.46, 0.835, 0.79, 'Shorter wavelength λ₂ = λ₀/n₂ in the denser medium n₂ > n₁')],
    '2.18': [(0.555, 0.445, 0.91, 0.775, 'TEM wave travelling in +z')],
    '2.19': [(0.66, 0.145, 0.91, 0.92, 'Linear polarization: x-polarized, y-polarized, tilted by φ')],
    '2.20': [(0.53, 0.565, 0.975, 0.905, 'Circular polarization: the E-vector tip traces a helix')],
    '2.21': [(0.12, 0.52, 0.88, 0.87, 'Linear, circular and elliptical polarization')],
    '2.24': [(0.07, 0.12, 0.45, 0.80, 'Measured ε′, ε″ and σ of building materials at 60 GHz (Pinhasi et al. 2008)')],
    '2.25': [(0.18, 0.215, 0.80, 0.815, 'Permittivity ε₁ (real) and ε₂ (imaginary) of α-lactose monohydrate, 0–1.8 THz')],
    '2.30': [(0.175, 0.14, 0.895, 0.64, 'Lossy medium: oscillation e^(−jβz) inside the decaying envelope e^(−αz); E₀/e at z = 1/α')],
    '2.31': [(0.18, 0.20, 0.785, 0.825, 'Animation frame: a sinusoidal wave decaying along a lossy line')],
    '2.32': [(0.095, 0.225, 0.535, 0.62, 'Skin depth δ = 1/α: the amplitude has dropped to E₀/e')],
    # ---------------- Deck 3 — Plane waves at interfaces ----------------
    '3.1':  [(0.025, 0.15, 0.93, 0.865, 'Boundary conditions: tangential E, H and k continuous; normal D, B continuous')],
    '3.2':  [(0.095, 0.14, 0.90, 0.70, 'Normal incidence: incident, reflected and transmitted E, H, k (y out of the page)'),
             (0.69, 0.71, 0.85, 0.905, 'Right-hand rule for E, H and k')],
    '3.3':  [(0.545, 0.13, 0.975, 0.44, 'Region I (z < 0) and region II (z > 0)')],
    '3.5':  [(0.48, 0.235, 0.97, 0.58, 'Air / PEC interface')],
    '3.6':  [(0.57, 0.225, 0.975, 0.515, 'Air / good-conductor interface')],
    '3.7':  [(0.14, 0.41, 0.62, 0.87, 'Wire-grid polarizer: metal rods along y in the plane z = 0, incident E with x- and y-components')],
    '3.8':  [(0.705, 0.145, 0.95, 0.38, 'Wire grid — regions I and II')],
    '3.9':  [(0.675, 0.14, 0.975, 0.395, 'Wire grid — regions I and II')],
    '3.10': [(0.68, 0.145, 0.97, 0.405, 'Wire grid — regions I and II')],
    '3.11': [(0.115, 0.28, 0.885, 0.85, 'Plane of incidence: spanned by kᵢ and the interface normal n')],
    '3.12': [(0.13, 0.375, 0.80, 0.86, 'TE wave: E₀ perpendicular to the plane of incidence')],
    '3.13': [(0.155, 0.34, 0.86, 0.845, 'TM wave: H₀ perpendicular to the plane of incidence')],
    '3.14': [(0.265, 0.13, 0.785, 0.90, 'TM wave (top) and TE wave (bottom) at an interface: angles φᵢ, φᵣ, φₜ')],
    '3.15': [(0.49, 0.16, 0.98, 0.57, 'TM wave: incident, reflected and transmitted wave vectors')],
    '3.16': [(0.485, 0.14, 0.975, 0.50, 'TM wave: field directions used for the components')],
    '3.17': [(0.47, 0.145, 0.96, 0.51, 'TM wave at the interface')],
    '3.18': [(0.445, 0.145, 0.96, 0.52, 'TE wave at the interface')],
    '3.22': [(0.225, 0.305, 0.685, 0.89, '|r_TE|² and |r_TM|² versus angle (εr1 = 1, εr2 = 2.25) with the Brewster angle')],
    # ---------------- Deck 4 — Parallel-plate waveguides ----------------
    '4.2':  [(0.05, 0.515, 0.94, 0.845, 'Commercial rectangular waveguide parts')],
    '4.3':  [(0.055, 0.28, 0.975, 0.865, 'Dielectric waveguides: optical fibre next to a fibreglass strand and a hair; light guided in a fibre')],
    '4.5':  [(0.215, 0.42, 0.725, 0.71, 'Parallel-plate waveguide: PEC plates at distance b, wave travelling in z')],
    '4.6':  [(0.57, 0.165, 0.975, 0.37, 'Parallel-plate guide: E₀ along y, H₀ in the x–z plane, k ≠ z')],
    '4.7':  [(0.57, 0.165, 0.975, 0.365, 'Parallel-plate guide, TE wave')],
    '4.8':  [(0.57, 0.165, 0.975, 0.365, 'Parallel-plate guide, TE wave')],
    '4.9':  [(0.025, 0.245, 0.30, 0.46, 'k = √(kₓ² + k_z²): wave-vector triangle'),
             (0.13, 0.595, 0.805, 0.87, 'Ray picture: the wave bounces between the plates; kₓ flips, k_z carries the wave along z')],
    '4.11': [(0.57, 0.48, 0.975, 0.685, 'Parallel-plate guide, boundary E_y = 0 at x = 0 and x = b')],
    '4.12': [(0.575, 0.25, 0.975, 0.455, 'Parallel-plate guide, TE_m modes')],
    '4.13': [(0.215, 0.215, 0.95, 0.87, 'E-field pattern of TE₁ (sin πx/b) and TE₂ (sin 2πx/b) at z = 0 and z = π/k_z')],
    '4.14': [(0.09, 0.29, 0.945, 0.73, 'Simulation: E-field of the fundamental TE mode between the PEC plates')],
    '4.15': [(0.025, 0.31, 0.98, 0.765, 'Simulation: magnitude (left) and direction (right) of E for the TE wave')],
    '4.17': [(0.155, 0.505, 0.91, 0.835, 'H-field pattern of TE₁: closed loops in the x–z plane, period 2π/k_z')],
    '4.18': [(0.03, 0.315, 0.975, 0.845, 'Simulation: magnitude (left) and direction (right) of H for the TE wave')],
    '4.20': [(0.55, 0.145, 0.975, 0.36, 'Parallel-plate guide, TM wave: H₀ along y')],
    '4.21': [(0.22, 0.215, 0.95, 0.87, 'H-field pattern of TM₁ (cos πx/b) and TM₂ (cos 2πx/b) at z = 0 and z = π/k_z')],
    '4.23': [(0.155, 0.54, 0.935, 0.85, 'E-field pattern of TM₁: field lines start and end on the plates')],
    # ---------------- Deck 5 — Rectangular waveguides ----------------
    '5.2':  [(0.03, 0.15, 0.975, 0.905, 'Standard waveguide bands WR-430 … WR-1.5 with frequency limits and a × b; photos of WR-90 and WR-3')],
    '5.6':  [(0.575, 0.175, 0.94, 0.405, 'Rectangular guide: wide side a along x, narrow side b along y')],
    '5.7':  [(0.615, 0.155, 0.97, 0.36, 'Rectangular guide a × b')],
    '5.8':  [(0.055, 0.61, 0.955, 0.88, 'Boundary conditions: Eₓ = 0 on the walls y = 0, b and E_y = 0 on the walls x = 0, a')],
    '5.13': [(0.08, 0.435, 0.895, 0.835, 'm = 4 half waves across a (kₓ = 4π/a) and n = 2 half waves across b (k_y = 2π/b)')],
    '5.14': [(0.09, 0.26, 0.87, 0.86, 'TE_mn electric-field patterns for m, n = 0 … 2 (a = 2b)')],
    '5.15': [(0.03, 0.13, 0.98, 0.91, 'Dispersion diagram (a = 6 cm, b = 3 cm): plane wave, TE₁₀, TE₀₁, TE₁₁; single-mode range 2.5–5 GHz')],
    '5.16': [(0.045, 0.18, 0.96, 0.79, 'TE₁₀ dispersion for εr = 1, 3, 5, 7 (a = 6 cm, b = 3 cm)')],
    '5.19': [(0.565, 0.17, 0.96, 0.43, 'Rectangular guide a × b, TM wave')],
    '5.20': [(0.65, 0.13, 0.975, 0.345, 'Rectangular guide a × b')],
    '5.21': [(0.56, 0.40, 0.97, 0.68, 'E_z = 0 on all four walls')],
    '5.24': [(0.065, 0.25, 0.875, 0.88, 'TM_mn magnetic-field patterns for m, n = 0 … 2 (a = 2b): only m, n ≥ 1 exist')],
    '5.28': [(0.03, 0.59, 0.97, 0.88, 'Rogers RO4003C / RO4350B datasheet: εr and dissipation factor tan δ')],
    # ---------------- Deck 6 — Optical waveguides ----------------
    '6.3':  [(0.03, 0.24, 0.97, 0.89, 'Data input: block coding and line coding')],
    '6.4':  [(0.03, 0.24, 0.97, 0.885, 'Optical transmitter: optical source, modulator, high-speed electronics')],
    '6.5':  [(0.03, 0.24, 0.99, 0.86, 'Optical receiver: photodetector, high-speed electronics, de-modulator')],
    '6.6':  [(0.11, 0.16, 0.90, 0.88, 'Transmission capacity per fibre vs. year of deployment (1980–2040)')],
    '6.7':  [(0.03, 0.37, 0.97, 0.83, 'Attenuation of coaxial cables vs. frequency and of a glass fibre vs. wavelength')],
    '6.9':  [(0.08, 0.41, 0.54, 0.79, 'Optical fibre, fibreglass from a ceiling tile and a human hair')],
    '6.12': [(0.08, 0.27, 0.60, 0.62, 'Fibre with core n₁ and a coating of lower index n₂ < n₁')],
    '6.16': [(0.02, 0.15, 0.99, 0.91, 'Polymer fibre (1 mm) and glass fibres: two multi-mode and one single-mode cross-section')],
    '6.17': [(0.11, 0.24, 0.89, 0.87, 'Photonic crystal fibres')],
    '6.18': [(0.27, 0.15, 0.97, 0.75, 'Step-index, graded-index and single-mode fibre: index profile, input pulse, ray paths')],
    '6.19': [(0.05, 0.25, 0.94, 0.78, 'Thick core: many ray paths broaden the pulse; thin core: one path keeps it')],
    '6.20': [(0.03, 0.33, 0.99, 0.65, 'Bit sequence through a multipath fibre: the output pulses overlap')],
    '6.21': [(0.48, 0.14, 0.99, 0.44, 'Film (slab) waveguide: core n_c between layers n_s, TE wave with E along y')],
    '6.23': [(0.05, 0.26, 0.53, 0.49, 'k_i = β + k_x: wave vector, propagation vector and transversal wave vector'),
             (0.11, 0.58, 0.95, 0.90, 'Ray picture: β < k₀n_i passes through, k₀n_c > β > k₀n_s zig-zags in the core')],
    '6.24': [(0.04, 0.25, 0.95, 0.73, 'Wave picture: oscillating in every layer (not guided) vs. decaying outside the core (guided)')],
    '6.25': [(0.69, 0.24, 0.96, 0.47, 'Slab of thickness h with the field oscillating in the core')],
    '6.26': [(0.33, 0.23, 0.82, 0.78, 'Left and right sides of the characteristic equations (h = 15 µm, λ = 0.8 µm, n_c = 1.49, n_s = 1.485)')],
    '6.27': [(0.23, 0.21, 0.74, 0.77, 'E-field of modes 0–3 across the slab (x in µm)')],
    '6.29': [(0.05, 0.29, 0.86, 0.81, 'Measured mode patterns of a round fibre (LP₀₁ … LP₅₁)')],
    '6.31': [(0.16, 0.17, 0.77, 0.79, 'Fibre loss vs. wavelength: experimental curve, Rayleigh scattering, UV and IR absorption')],
    '6.34': [(0.05, 0.23, 0.97, 0.46, 'Pulse broadening during fibre transmission')],
    '6.35': [(0.06, 0.30, 0.95, 0.74, 'Ray entering the slab: angles α_k (outside), ϕ_k (to the axis), φ_k (to the normal)')],
    '6.36': [(0.47, 0.14, 0.99, 0.44, 'Entry face and core/cladding interface with the angles of Snell’s law')],
    '6.37': [(0.09, 0.18, 0.92, 0.70, 'Microscope objective (NA 0.40) and collimating lens with acceptance angle ϕ')],
    '6.38': [(0.05, 0.24, 0.96, 0.50, 'Bits 1 0 0 1 0 1 through a multimode fibre: the output pulses overlap')],
    '6.41': [(0.27, 0.26, 0.98, 0.88, 'Multi-mode vs. single-mode fibre: ray paths and intensity profiles')],
    '6.42': [(0.06, 0.46, 0.53, 0.89, 'Datasheet Thorlabs 1550BHP: NA 0.13, second-mode cut-off 1400 ± 50 nm')],
    '6.43': [(0.04, 0.14, 0.99, 0.89, 'Fibre drawing tower and its stations')],
    '6.44': [(0.20, 0.22, 0.78, 0.87, 'Datasheet single-mode fibre: core 9.0 µm, mode field diameter 9.5 µm')],
    '6.45': [(0.07, 0.24, 0.95, 0.72, 'Gaussian field across the fibre and the mode field diameter (E₀/e points)')],
    '6.46': [(0.14, 0.27, 0.83, 0.50, 'Waveguide dispersion: the field in the cladding travels faster — the pulse broadens'),
             (0.14, 0.64, 0.83, 0.88, 'Larger wavelengths (wider mode field) are affected more')],
    '6.47': [(0.12, 0.28, 0.84, 0.75, 'SiO₂: refractive index n and group index N vs. wavelength, and group-velocity dispersion')],
    '6.48': [(0.11, 0.32, 0.87, 0.87, 'Group refractive index n_g(λ) of silica with its minimum near 1280 nm')],
    '6.49': [(0.12, 0.25, 0.77, 0.86, 'Chromatic dispersion: material D_m, waveguide D_w and total D of standard SMF')],
    '6.50': [(0.22, 0.27, 0.75, 0.47, 'Normal dispersion (D negative): the pulse spreads, long wavelengths ahead'),
             (0.22, 0.66, 0.75, 0.88, 'Anomalous dispersion (D positive): short wavelengths ahead')],
    '6.51': [(0.06, 0.16, 0.94, 0.84, 'Group velocity vs. wavelength: maximum at 1280 nm, transmission window at 1550 nm')],
    '6.52': [(0.04, 0.23, 0.99, 0.64, 'Datasheet SMF-28: attenuation, MFD, dispersion ≤ 18 ps/(nm·km) at 1550 nm')],
    '6.53': [(0.05, 0.33, 0.99, 0.80, 'Refractive-index profiles of SSMF and DCF')],
    '6.54': [(0.12, 0.26, 0.88, 0.66, 'Mode fields for λ₁ > λ₂ over the SSMF and DCF profiles')],
    '6.55': [(0.09, 0.15, 0.87, 0.77, 'Dispersion map: accumulation in each span and compensation in a DCM')],
    '6.59': [(0.08, 0.31, 0.94, 0.72, 'WDM: laser diodes λ₁ … λn, MUX, fibre, DEMUX, photodetectors')],
    '6.60': [(0.13, 0.15, 0.87, 0.67, 'CWDM and DWDM channels and the O, E, S, C, L, U bands')],
    '6.61': [(0.11, 0.34, 0.85, 0.91, 'Optical spectrum of a WDM system in the C and L band')],
    '6.62': [(0.11, 0.17, 0.82, 0.89, 'Telecom bands O … U on the fibre attenuation curve')],

    # ---------------- Deck 7 — Antenna design 1 ----------------
    '7.2':  [(0.13, 0.14, 0.79, 0.775, 'Electromagnetic spectrum with size references and typical sources (Cheng et al. 2022)')],
    '7.4':  [(0.195, 0.135, 0.775, 0.885, '5G vs. 4G key capabilities: data rate, latency, mobility, number of devices …')],
    '7.5':  [(0.035, 0.165, 0.965, 0.82, 'Mobile communications, IoT and Industry 4.0 linked by a fibre-optic node')],
    '7.6':  [(0.03, 0.18, 0.955, 0.825, 'Wire antennas: dipole, loop, helix')],
    '7.7':  [(0.05, 0.19, 0.90, 0.835, 'Aperture antennas: pyramidal horn, circular horn, rectangular waveguide antenna')],
    '7.8':  [(0.03, 0.20, 0.975, 0.845, 'Reflector antennas: photos and the four feed / sub-reflector configurations')],
    '7.9':  [(0.04, 0.22, 0.985, 0.835, 'Patch antennas: rectangular patch and shapes of microstrip patch elements')],
    '7.10': [(0.035, 0.20, 0.97, 0.80, 'Lens antennas: photos and lens shapes for n > 1 and n < 1')],
    '7.11': [(0.055, 0.295, 0.925, 0.66, 'Log-periodic antennas: log-spiral, log-tooth, bow-tie')],
    '7.12': [(0.05, 0.225, 0.955, 0.785, 'Antenna arrays: phased array (massive MIMO), patch array, slot antenna')],
    '7.13': [(0.29, 0.305, 0.875, 0.67, 'Short antennas (≪ λ): short dipole and short loop')],
    '7.14': [(0.32, 0.315, 0.905, 0.675, 'Resonant antennas: λ/2 dipole and microstrip patch (λ/2)')],
    '7.15': [(0.04, 0.33, 0.97, 0.685, 'Broadband antennas: log-spiral, log-tooth, Vivaldi')],
    '7.16': [(0.035, 0.205, 0.455, 0.71, 'Area element dA = r²·sinθ dθ dφ on a sphere')],
    '7.17': [(0.04, 0.185, 0.45, 0.67, 'Area element on a sphere (used for A = 4πr²)')],
    '7.18': [(0.23, 0.315, 0.79, 0.705, 'Plane wave: E, H and the average Poynting vector S_av')],
    '7.19': [(0.03, 0.28, 0.43, 0.76, 'Point source: E (θ-direction) and H (φ-direction) on a sphere')],
    '7.25': [(0.06, 0.315, 0.395, 0.765, 'Isotropic radiator: P_rad spread evenly over a sphere')],
    '7.26': [(0.025, 0.49, 0.495, 0.87, 'Spherical coordinates for the radiation pattern: θ from z, φ in the x–y plane')],
    '7.27': [(0.025, 0.145, 0.955, 0.905, 'Dipole: 3-D pattern, vertical (elevation) and horizontal (azimuth) cuts')],
    '7.28': [(0.02, 0.145, 0.97, 0.905, 'Dipole array: 3-D pattern, elevation and azimuth cuts')],
    '7.29': [(0.07, 0.17, 0.97, 0.83, '3-D pattern and circular 2-D pattern: major, minor, side and back lobes, HPBW, FNBW (Balanis)')],
    '7.30': [(0.025, 0.19, 0.975, 0.775, 'Circular and linear 2-D pattern with HPBW and FNBW (Balanis)')],
    '7.31': [(0.045, 0.135, 0.495, 0.535, 'Pattern parameters: HPBW, FNBW, side lobe level, main / side / back lobes')],
    '7.33': [(0.03, 0.29, 0.84, 0.695, 'Angular resolution: two sources inside θ_res cannot be resolved')],
    '7.35': [(0.025, 0.505, 0.925, 0.885, 'Narrow-beam antenna vs. isotropic radiator with the same P_rad: S = D·S_i')],
    '7.38': [(0.03, 0.24, 0.635, 0.87, 'Horn antenna: input terminals (gain reference) and output terminals (directivity reference)')],
    '7.41': [(0.09, 0.40, 0.91, 0.885, 'Ideal (Hertzian) dipole of length Δl at the origin, along z')],
    '7.42': [(0.03, 0.145, 0.345, 0.70, 'Ideal dipole: constant current I₀ over Δl')],
    '7.44': [(0.70, 0.11, 0.975, 0.36, 'Coordinates of the observation point')],
    '7.45': [(0.67, 0.12, 0.985, 0.37, 'Coordinates of the observation point'),
             (0.03, 0.49, 0.975, 0.83, 'Omnidirectional pattern sin θ: 3-D view, cut and polar plot')],
    '7.47': [(0.045, 0.30, 0.35, 0.875, 'Short dipole: triangular current distribution over l')],
    # ---------------- Deck 8 — Antenna design 2 ----------------
    '8.2':  [(0.06, 0.21, 0.46, 0.565, 'Equivalent circuit: termination Z_T and antenna R_r, R_L, X_A')],
    '8.3':  [(0.58, 0.11, 0.975, 0.465, 'Equivalent circuit of the antenna at the terminals A, B')],
    '8.8':  [(0.545, 0.145, 0.975, 0.875, 'Single dipole and double dipole: distances R₁, R₂ to the observation point')],
    '8.9':  [(0.57, 0.155, 0.98, 0.51, 'Double dipole, spacing d, far-field approximation θ₁ ≈ θ₂ ≈ θ')],
    '8.10': [(0.04, 0.455, 0.975, 0.875, 'Pattern multiplication: single element × array factor = antenna array')],
    '8.11': [(0.10, 0.13, 0.92, 0.745, 'Double dipole: analytical vs. simulated pattern, 3-D views')],
    '8.14': [(0.71, 0.365, 0.975, 0.905, 'Element pattern and double-dipole pattern')],
    '8.15': [(0.50, 0.53, 0.955, 0.895, 'Array factor and total pattern for d = λ')],
    '8.17': [(0.01, 0.12, 0.345, 0.57, 'Linear array of N ideal dipoles along z, spacing d')],
    '8.18': [(0.69, 0.13, 0.975, 0.535, 'Linear array geometry')],
    '8.19': [(0.025, 0.20, 0.96, 0.895, 'Double dipole vs. linear array with 5 elements: 3-D and polar patterns')],
    '8.20': [(0.03, 0.25, 0.975, 0.66, 'Effect of N (d = λ): N = 3, 5, 10')],
    '8.21': [(0.03, 0.26, 0.97, 0.695, 'Effect of d (N = 5): d = λ/2, λ, 2λ')],
    '8.28': [(0.74, 0.225, 0.975, 0.55, 'Linear phased array geometry')],
    '8.29': [(0.045, 0.27, 0.97, 0.695, 'Beam steering (N = 5, d = λ/2): α = 0°, 30°, 60°')],
    '8.30': [(0.10, 0.12, 0.975, 0.775, 'Phased array: analytical vs. simulated pattern, 3-D views')],
    '8.31': [(0.045, 0.17, 0.975, 0.685, '2-D phased array and its steered pencil beams')],
    '8.32': [(0.025, 0.385, 0.975, 0.905, '12 GHz phased array with BST phase shifters: hardware and measured patterns (Nikfalazar et al. 2017)')],
    '8.33': [(0.085, 0.16, 0.90, 0.86, 'Dipole as base station: energy everywhere, little at the users')],
    '8.34': [(0.065, 0.14, 0.93, 0.885, 'Fixed antenna array as base station: only the “lucky user” is served')],
    '8.35': [(0.055, 0.13, 0.94, 0.885, 'Phased array as base station: the beam follows the user')],
    '8.36': [(0.12, 0.30, 0.86, 0.615, 'MIMO: equally fed elements form one “antenna” (α₁ … α₆)')],
    '8.37': [(0.11, 0.24, 0.865, 0.89, 'Massive MIMO base station: several beams for several users')],
    '8.39': [(0.01, 0.43, 0.50, 0.845, 'Satellite transmitter: gain G(θ, φ) towards the point P at distance r')],
    '8.40': [(0.065, 0.135, 0.42, 0.58, 'Receiving dipole tilted by ψ_P against the incident plane wave'),
             (0.07, 0.60, 0.44, 0.88, 'Equivalent circuit of the receiving antenna, received power P_r')],
    '8.41': [(0.02, 0.135, 0.455, 0.86, 'Satellite link: transmitter gain G₀, distance r, receiving dish')],
    '8.42': [(0.035, 0.225, 0.565, 0.83, 'Free-space propagation loss vs. distance for 1.5–100 GHz (GEO marked)')],
    '8.43': [(0.005, 0.195, 0.33, 0.775, 'Satellite link of the example: G_S = 34 dBi, G_E = 36 dBi, r = 36 000 km, 12 GHz')],
    # ---------------- Deck 9 — Finite dipoles, image theory, apertures ----------------
    '9.6':  [(0.02, 0.305, 0.435, 0.82, 'Sinusoidal current on dipoles of length λ/2, λ and 3λ/2')],
    '9.8':  [(0.025, 0.53, 0.975, 0.875, 'Power patterns: ideal dipole, λ/2 dipole, λ dipole')],
    '9.9':  [(0.235, 0.14, 0.745, 0.675, 'Patterns for L ≪ λ, L = λ/2, L = λ, L = 3λ/2')],
    '9.12': [(0.41, 0.425, 0.94, 0.905, 'Directivity vs. dipole length (0.5 λ … 5 λ)')],
    '9.13': [(0.02, 0.19, 0.94, 0.87, 'Input impedance of finite dipoles: Re{Z_A} and Im{Z_A} vs. l/λ')],
    '9.14': [(0.065, 0.18, 0.89, 0.835, 'Line sources (l ≫ λ): HPBW, FNBW, SLL and directivity for four current distributions')],
    '9.18': [(0.175, 0.20, 0.79, 0.615, 'Ideal dipole at height d above a perfect ground plane: direct and reflected wave')],
    '9.19': [(0.27, 0.135, 0.95, 0.78, 'Image source at −d replaces the ground plane')],
    '9.21': [(0.155, 0.26, 0.875, 0.695, 'Quarter-wave monopole on PEC = λ/2 dipole')],
    '9.27': [(0.05, 0.155, 0.45, 0.48, 'Rectangular aperture a × b with distributions I(x), I(y)')],
    '9.28': [(0.655, 0.155, 0.975, 0.42, 'Separable aperture distribution I(x)·I(y)')],
    '9.29': [(0.62, 0.14, 0.975, 0.415, 'Uniform rectangular aperture')],
    '9.30': [(0.02, 0.27, 0.95, 0.80, 'Far field of uniform apertures: a = 3λ, b = 2λ and a = b = 3λ')],
    '9.33': [(0.045, 0.155, 0.50, 0.43, 'TE₁₀ field in the open waveguide aperture')],
    '9.36': [(0.025, 0.42, 0.975, 0.875, 'Measured E- and H-plane patterns at 55–65 GHz (Liu et al. 2018)')],
    '9.37': [(0.065, 0.18, 0.94, 0.845, 'E-plane sectoral horn and its E/H-plane patterns')],
    '9.38': [(0.09, 0.145, 0.93, 0.765, 'H-plane sectoral horn and its E/H-plane patterns')],
    '9.39': [(0.03, 0.19, 0.955, 0.86, 'Directivity of sectoral horns vs. aperture; 15 dB and 25 dB horns')],
    '9.40': [(0.10, 0.17, 0.94, 0.865, 'Pyramidal horn and its E/H-plane patterns')],
    '9.41': [(0.105, 0.225, 0.495, 0.52, 'Corrugated horn (cross-section)'),
             (0.16, 0.635, 0.395, 0.89, 'Ridged-waveguide horn')],
}


def render(doc, cache, idx):
    if idx not in cache:
        p = doc[idx]
        cache[idx] = p.render(scale=RENDER_W / p.get_width()).to_pil().convert('RGB')
    return cache[idx]


def main(args):
    sheet = '--sheet' in args
    decks = [a for a in args if a.isdigit()] or sorted({k.split('.')[0] for k in FIGS})
    out_js = os.path.join(ROOT, 'public', 'slide-figs.js')
    data = {}
    if os.path.exists(out_js):           # keep entries of decks that are not rebuilt now
        txt = open(out_js, encoding='utf-8').read()
        data = json.loads(txt[txt.index('{'):txt.rindex('}') + 1])
        data = {k: v for k, v in data.items() if k.split('.')[0] not in decks}
    for deck in decks:
        folder = os.path.join(ROOT, 'public', 'slides', 'figs', 'd' + deck)
        os.makedirs(folder, exist_ok=True)
        for old in glob.glob(os.path.join(folder, '*.webp')):
            os.remove(old)
        doc = pdfium.PdfDocument(os.path.join(ROOT, 'slides', deck + '.pdf'))
        cache, thumbs, total = {}, [], 0
        for key in sorted((k for k in FIGS if k.split('.')[0] == deck), key=lambda k: int(k.split('.')[1])):
            n = int(key.split('.')[1])
            full = render(doc, cache, n - 1)
            W, H = full.size
            items = []
            for k, (x0, y0, x1, y1, cap) in enumerate(FIGS[key]):
                im = full.crop((round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H)))
                if im.width > MAX_W:
                    im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
                name = f'{deck}-{n:02d}-{"abcdefgh"[k]}.webp'
                path = os.path.join(folder, name)
                im.save(path, 'WEBP', quality=82, method=6)
                total += os.path.getsize(path)
                # dw = display width in CSS px when the whole slide is shown 1000 px wide (keeps sketches at slide size)
                items.append({'src': f'/assets/slides/figs/d{deck}/{name}', 'w': im.width, 'h': im.height,
                              'dw': max(240, round((x1 - x0) * 1000)), 'cap': cap})
                thumbs.append((key, im))
            data[key] = items
        print(f'deck {deck}: {len(thumbs)} figures, {total // 1024} KB')
        if sheet and thumbs:
            tw, th = 360, 250
            cols = 4
            rows = (len(thumbs) + cols - 1) // cols
            s = Image.new('RGB', (cols * (tw + 8), rows * (th + 24)), (40, 40, 40))
            d = ImageDraw.Draw(s)
            for i, (key, im) in enumerate(thumbs):
                t = im.copy(); t.thumbnail((tw, th))
                x, y = (i % cols) * (tw + 8), (i // cols) * (th + 24)
                s.paste(t, (x, y + 20))
                d.text((x + 3, y + 4), key, fill=(255, 220, 80))
            p = os.path.join(ROOT, 'slides_review', '_render', f'figs_d{deck}.png')
            os.makedirs(os.path.dirname(p), exist_ok=True)
            s.save(p)
            print('sheet', p)
    ordered = dict(sorted(data.items(), key=lambda kv: tuple(int(x) for x in kv[0].split('.'))))
    with open(out_js, 'w', encoding='utf-8') as f:
        f.write('/* Generated by tools/extract_figures.py — figures cut from the professor\'s slides, shown inline in the lecture cards. */\n')
        f.write('window.SLIDE_FIGS = ' + json.dumps(ordered, ensure_ascii=False, indent=1) + ';\n')
    print('wrote', os.path.relpath(out_js, ROOT), len(ordered), 'slides')


if __name__ == '__main__':
    main(sys.argv[1:])
