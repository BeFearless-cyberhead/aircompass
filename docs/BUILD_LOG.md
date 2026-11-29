# Build Log

| Date | Ticket / Step | Summary | Verification |
|---|---|---|---|
| 2026-11-25 | T01–T02 | Day-1 skeleton, CSP gate (`src/proxy.ts`, `next.config.ts`), `types.ts`, `schemas.ts`, `en.json`/`hi.json` | `npm run verify` green |
| 2026-11-25 | T03–T09 | Engine modules (`bands`, `naqi`, `indoor`, `sensitivity`, `schedule`, `exposure`, `emissions`, `window`, `catalog`, `impact`, `select`, `myths`) + golden tests | `oracle:check` + golden + ordering tests green |
| 2026-11-25 | T10–T13 | Open-Meteo & geocoding providers, demo fixture, LLM client/prompt/tokens/fallback, `/api/context`, `/api/plan`, `/api/chat`, rate limit & sanitize | API contract & security tests green |
| 2026-11-26 | T14–T20 | Full UI (`TodayView`, `SetupForm`, `PlanView`, `ImpactView`, `BriefView`), 12-persona eval harness + recorded fixtures (`144/144` pass), `scripts/measure.ts` (`docs/EFFICIENCY.md`), Playwright + axe matrix | `npm run eval`, `npm run measure`, `npm run test:e2e` |
| 2026-11-29 | T22 | Documentation set (`README.md`, `ARCHITECTURE.md`, `SECURITY.md`, `LICENSE`, `docs/*`, `docs/ADR/*`) and final verification | `npm run verify`, `npm run csp:smoke` |
