# Methodology & Sources

Every numeric parameter in AirCompass is either cited from an authoritative standard or explicitly flagged as an assumption with a range.

## Sources & Verification Table

| Parameter / Standard                    | Value / Rule                                                                                                                                                                                         | Source                                                            | Verified on |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ----------- |
| US EPA PM2.5 AQI breakpoints            | 2024 revision: `[0–9.0, 9.1–35.4, 35.5–55.4, 55.5–125.4, 125.5–225.4, 225.5–325.4]`; 301–500 is one bracket; truncated to 0.1 µg/m³                                                                  | 40 CFR Part 58 Appendix G                                         | 2026-11-25  |
| WHO 24-hour PM2.5 guideline             | 15 µg/m³ (reference line on 24h chart)                                                                                                                                                               | WHO Global Air Quality Guidelines (2021)                          | 2026-11-25  |
| India CPCB NAQI breakpoints             | PM2.5 & PM10 sub-indices, max rule, ≥ 16 valid hours for 24h mean. Severe `250+` / `430+` upper anchors `380` / `510` are **conventions (assumptions)**, flagged `assumption: true` in `golden.json` | CPCB National Air Quality Index                                   | 2026-11-25  |
| Open-Meteo / CAMS resolution            | ~11 km hourly inside Europe; ~25–45 km 3-hourly interpolated globally (including India)                                                                                                              | Open-Meteo Air Quality API docs                                   | 2026-11-25  |
| Home-air mass balance                   | `dC/dt = P·a·Cout + S - (a + k + q)·C`, exact analytical hourly step                                                                                                                                 | Single-zone indoor mass-balance model                             | 2026-11-25  |
| Three parameter sets (`sensitivity.ts`) | Conservative (`P=0.9, k=0.2, derate=0.3, a=1.0, N95=0.4`), Base (`0.8, 0.3, 0.5, 0.7, 0.2`), Optimistic (`0.7, 0.4, 0.7, 0.5, 0.1`)                                                                  | Assumption + range                                                | 2026-11-25  |
| Cooking source term `S`                 | Biomass 60, other 25, LPG 10, induction 0 µg/m³/h at hours 07 & 19; `cookVent` halves `S`                                                                                                            | Assumption + range (±50 %)                                        | 2026-11-25  |
| Breathing factors `v`                   | Sleep 0.8, indoor/commute 1.0, walk 2.0, indoor exercise 2.5, cycle 3.0, outdoor exercise 4.0                                                                                                        | US EPA Exposure Factors Handbook (starter starters)               | 2026-11-25  |
| Commute emission factors                | Car 0.17, two-wheeler 0.10, auto 0.09, bus 0.07, metro 0.035 kg CO₂e/pkm; 48 weeks/yr                                                                                                                | DEFRA / India GHG Program starters (`data/emission-factors.json`) | 2026-11-25  |
| Cigarette-equivalent rule of thumb      | `exposure / 22` ("rule of thumb, not a clinical measure")                                                                                                                                            | Berkeley Earth                                                    | 2026-11-25  |

## Worked Example (Severe Day)

On the severe-winter fixture day (Greater Noida, 15 m² room, 12 km car commute, LPG cooking):

- **Filtration** (HEPA/DIY purifier) produces the largest reduction in 24-hour breathed exposure, followed by **N95 masks** on open transport, **moving exercise indoors**, and **window/exercise timing**.
- **Transit swaps** (e.g., car → bus) reduce annual CO₂e (e.g., `576 kg CO₂e/yr` for 12 km × 5 days/wk) while _increasing_ breathing exposure on a severe day (car cabin assumed `0.6 × Cout` vs bus `1.0 × Cout`). AirCompass displays this negative exposure delta honestly as a trade-off and pairs it with N95 guidance.

## Limitations & Known Guard Gaps

- **Coarse modelled data:** CAMS global ~25–45 km grid can understate local roadside or neighbourhood peaks compared to ground monitors.
- **Single-zone home model:** Treats the home as one well-mixed volume; ignores room-to-room gradients.
- **Output guard known gaps:** Letter-spaced numbers (`"f o r t y"`), languages other than EN/HI, Roman numerals, Hindi compound spellings outside `data/number-words.hi.json`, and numberless exaggeration (`"completely eliminates smog"`). Covered by 12-persona eval invariants and human review.
- **Not medical advice.**
