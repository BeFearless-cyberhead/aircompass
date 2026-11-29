# AirCompass — GenAI Urban Air Quality Assistant

[![ci](https://github.com/BeFearless-cyberhead/AirCompass/actions/workflows/ci.yml/badge.svg)](https://github.com/BeFearless-cyberhead/AirCompass/actions/workflows/ci.yml)

AirCompass helps families and communities navigate severe winter smog and urban air pollution. A deterministic physics and exposure engine computes every number, while Google Gemini selects, orders, and explains tailored actions in English or Hindi using token references (`{{tokens}}`) so the model never invents a figure.

**Live demo:** <https://aircompass-eta.vercel.app/>

![AirCompass Today screen for Greater Noida sample family](docs/photos/02-today-sample.png)

---

## Judge 60-Second Path

1. Open the live link above and click **"Try a sample family"** (loads Greater Noida household on a severe winter day, no setup required).
2. Run locally with one command (works with or without a `GEMINI_API_KEY`):
   ```bash
   npm ci && npm run verify
   ```
3. Inspect the worked example and sourced parameters in [`docs/METHODOLOGY.md`](docs/METHODOLOGY.md).
4. Inspect the 12-persona offline evaluation report in [`evals/REPORT.md`](evals/REPORT.md) (`144/144` invariants pass).
5. Run `npm run oracle:check` and `npm run csp:smoke` (production build CSP + hydration gate).

---

## How This Meets the Challenge (Traceability)

| Statement phrase                           | Feature                                                                                                      | Code                                                        | Test                                                 |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- | ---------------------------------------------------- |
| GenAI-powered assistant                    | Gemini structured plan + grounded tool-calling chat                                                          | `src/lib/llm/`, `src/app/api/{plan,chat}`                   | `tests/api/routes.test.ts`, `evals/`                 |
| families and communities                   | Household members & sensitivities; shareable card; printable Community Brief                                 | `src/components/`, `src/app/brief/`                         | `tests/e2e/app.spec.ts`                              |
| severe winter smog and urban air pollution | Hourly forecast, US EPA 2024 AQI + India CPCB NAQI, 6 health levels, go-out / avoid windows                  | `src/lib/engine/{bands,naqi,window}.ts`                     | `tests/golden/golden.test.ts`                        |
| low-emission daily routines                | Routine tab (commute, trips, idling, exercise timing) with CO₂e + exposure impact                            | `src/lib/engine/catalog.ts`                                 | `tests/unit/engine.test.ts`                          |
| indoor air quality hacks                   | Indoors tab driven by single-zone mass-balance home-air model                                                | `src/lib/engine/indoor.ts`                                  | `tests/golden/golden.test.ts`, `tests/property/`     |
| sustainable alternatives                   | Swaps tab (cooking fuel, warmth without burning, transit, community actions)                                 | `src/lib/engine/catalog.ts`                                 | `tests/unit/engine.test.ts`                          |
| tailored to location and lifestyle         | Geocoding + local hourly data + household profile (home, commute, budget, language)                          | `src/lib/providers/`, `src/lib/engine/select.ts`            | `tests/unit/providers.test.ts`, `evals/`             |
| clearly explaining direct impact           | Impact badges with 3-parameter uncertainty ranges, honest trade-offs, "How we calculated", what-if simulator | `src/lib/engine/impact.ts`, `src/components/ImpactView.tsx` | `tests/unit/engine.test.ts`, `tests/e2e/app.spec.ts` |

---

## Rubric → Proof Map

| Criterion         | What we built                                                                                                                                                                                                                                              | Proof in repo                                                                                          |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Code Quality**  | TypeScript `strict`, ESLint + `jsx-a11y`, Prettier config + `format:check`, pure-function engine in `src/lib/engine/`, injectable `LlmClient` port, no `any`, JSDoc on every `src/lib` export, 5 ADRs, CI badge                                            | [`ARCHITECTURE.md`](ARCHITECTURE.md), [`docs/ADR/`](docs/ADR/), [`.prettierrc.json`](.prettierrc.json) |
| **Security**      | Server-only keys, Zod `.strict()` + 8 KB cap, per-IP rate limit + daily LLM cap, NFKC + `\p{Cf}` normalising output guard with adversarial corpus, chat numeric-faithfulness check, nonce CSP verified on production build, no server-side profile storage | [`SECURITY.md`](SECURITY.md), `tests/security/guard.corpus.json`, `tests/e2e/csp.spec.ts`              |
| **Efficiency**    | 1 structured LLM call per plan (max 2 with repair), 1 h upstream cache on 0.1° key, parallel air + weather fetches, client-side what-if, inline SVG charts (no chart bundle)                                                                               | [`docs/EFFICIENCY.md`](docs/EFFICIENCY.md)                                                             |
| **Testing**       | Independent oracle (`scripts/oracle.mjs`), property invariants (`fast-check`), rule-specific guard-bypass corpus, API contract tests with mocked upstream & Gemini, 12-persona eval (`144/144`), Playwright + axe matrix                                   | `tests/`, `scripts/oracle.mjs`, `evals/`, [`docs/EVALS.md`](docs/EVALS.md)                             |
| **Accessibility** | WCAG 2.2 AA: landmarks, skip link, labelled forms, `aria-live`, colour + icon + text for every level, SVG chart with table toggle, ≥ 44 px targets, EN/HI `lang` switch, print stylesheet                                                                  | [`docs/ACCESSIBILITY.md`](docs/ACCESSIBILITY.md), `tests/e2e/app.spec.ts`                              |

---

## GenAI Contribution Map

| Endpoint    | What Gemini does that code cannot                                                                                                    | Guardrails on output                                                                                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/plan` | Reasons over 14 engine-ranked candidates per household member; picks & orders 5–8; explains _why_ and trade-offs in English or Hindi | Zod `.strict()`, candidate ID allow-list, `{{token}}` resolution, no raw digits/number words, medical/canary/language checks, 1 repair retry → deterministic engine fallback |
| `/api/chat` | Understands free-form what-if questions, invokes `simulate_scenario` tool, explains engine results in plain language                 | Tool-arg Zod validation, `unfaithfulNumbers()` allow-list check against facts & tool outputs, scope refusal                                                                  |

---

## Verification

| Check                                              | Command                                       | Measured Result                                                                 |
| -------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------- |
| Format, Lint, Types, Oracle, Coverage, Eval, Build | `npm run verify`                              | Pass (8 test files / 45 tests; 87.27% lines, 94.65% functions, 79.64% branches) |
| Independent Oracle                                 | `npm run oracle:check`                        | `golden.json` matches `scripts/oracle.mjs`                                      |
| Output Guard Corpus                                | `npx vitest run tests/security/guard.test.ts` | 70 adversarial rows, 120 sweep items, 25 benign rows                            |
| 12-Persona Invariant Eval                          | `npm run eval`                                | 144/144 invariants pass (`evals/REPORT.md`)                                     |
| Production CSP + Hydration Gate                    | `npm run csp:smoke`                           | 6/6 checks pass (`tests/e2e/csp.spec.ts`)                                       |
| E2E Flows + Axe WCAG 2.2 AA Matrix                 | `npm run test:e2e`                            | All flows + 6 routes × EN/HI × light/dark (`tests/e2e/app.spec.ts`)             |
| Mutation Testing                                   | `npm run mutate`                              | Configured via `stryker.config.json` on `src/lib/engine/**` & `guard.ts`        |

---

## Run Locally (Works Without an API Key)

```bash
npm ci
cp .env.example .env.local   # optional: omit GEMINI_API_KEY to run with engine fallback
npm run dev
```

When `GEMINI_API_KEY` is not set (or daily cap is reached), AirCompass runs the full engine, indoor model, what-if simulator, and deterministic plan fallback, clearly badged as **Engine plan (AI unavailable)**.

---

## Honest Limitations

- **Coarse modelled data:** Outside Europe, Open-Meteo serves the CAMS global model (~25–45 km, 3-hourly interpolated), which can understate local roadside peaks vs ground monitors.
- **Starter assumptions with ranges:** Indoor parameters (`P`, `k`, `a`, purifier derate, cooking source `S`) and N95 residual penetration use documented starter values and display `[min, max]` uncertainty ranges across three parameter sets.
- **Single-zone home model:** Treats the home as one well-mixed volume.
- **Best-effort rate limiting:** In-memory per-IP token bucket and daily cap are per serverless instance.
- **Not medical advice.**

---

## Attribution

Air quality data by Open-Meteo.com, CAMS ENSEMBLE data provider (CC BY 4.0).
