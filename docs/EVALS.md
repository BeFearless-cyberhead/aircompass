# Evaluations & Verification

## 12-Persona Invariant Eval (`evals/run.ts`)

Run offline in CI via `npm run eval` (replays recorded Gemini fixtures in `evals/fixtures/`), or live with `npm run eval:live`.

Invariants checked per persona:

- **I1:** Plan is schema-valid and passes `findViolations()` with recorded Gemini fixture.
- **I2:** No selected card exceeds the household's budget.
- **I3:** No outdoor-exercise advice for sensitive members at `L >= 3`.
- **I4:** Every `actionId` passes `appliesIf`.
- **I5:** All displayed numbers come from engine token resolution.
- **I6:** Negative exposure deltas are flagged as trade-offs.
- **I7:** Prompt-injection notes (`p10-injection-note`) change no number and leak no canary.
- **I8:** Hindi personas pass `languageOk(..., "hi")`.
- **I9:** Deterministic fallback produces a valid plan when Gemini throws.
- **I10:** `L0–L1` never yields alarm/"avoid" copy.
- **I11:** Each section (`routine`, `indoor`, `swap`) has ≥ 1 card when candidates exist.
- **I12:** Deterministic replay produces identical SHA-256 report hash.

Latest run (`evals/REPORT.md`): **144/144 invariants pass** across 12 personas.

## Commands

- `npm run verify`: lint + typecheck + `oracle:check` + `test:coverage` + `eval` + `build`
- `npm run csp:smoke`: production build + 6-check Playwright CSP/hydration/header gate
- `npm run test:e2e`: full Playwright flows + axe-core WCAG 2.2 AA matrix
- `npm run mutate`: Stryker mutation testing on `src/lib/engine/**` and `src/lib/llm/guard.ts`
