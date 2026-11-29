# Architecture

AirCompass separates **deterministic computation** from **LLM reasoning and phrasing**:

```mermaid
flowchart LR
  UI["Next.js UI (App Router)"] -->|place/coords| CTX["/api/context"]
  CTX --> OM["Open-Meteo Air + Weather (1h cache)"]
  UI -->|profile + context| PLAN["/api/plan"]
  PLAN --> ENG["Engine: bands, NAQI, indoor, exposure, impact, windows, ranking"]
  ENG --> LLM["Gemini: select + word (JSON schema, {{tokens}})"]
  LLM --> GUARD["Guard: schema, ids, tokens, no raw digits, language"]
  GUARD -->|pass| UI
  GUARD -->|fail, 1 repair| LLM
  GUARD -->|fail twice| FB["Deterministic fallback plan"]
  FB --> UI
  UI -->|question| CHAT["/api/chat"]
  CHAT <-->|function calls| TOOL["simulate_scenario -> Engine"]
  CHAT --> LLM
```

## Layers

1. **Providers (`src/lib/providers/`)**:
   - `openMeteo.ts`: Parallel fetch of Open-Meteo Air Quality and Weather APIs with 5 s timeout, 1 retry, Zod validation, and 1 h Next.js cache (`revalidate: 3600`) keyed by 0.1°-rounded coordinates.
   - `geocode.ts`: Open-Meteo geocoding with 5 s timeout and Zod validation.
   - `demo.ts`: Recorded severe-winter-day fixture (and illustrative fallback) so visitors and judges always see the full experience.

2. **Deterministic Engine (`src/lib/engine/`)**:
   - `bands.ts`: US EPA 2024 PM2.5 AQI breakpoints and health levels `L0..L5`.
   - `naqi.ts`: India CPCB NAQI PM-based approximation (PM2.5 and PM10 sub-indices, max rule, 16-hour sufficiency check).
   - `indoor.ts`: Exact analytical solution to the single-zone mass-balance ODE `dC/dt = P·a·Cout + S - (a + k + q)·C`.
   - `schedule.ts` & `exposure.ts`: 24-hour sub-slot schedule and breathing-weighted exposure `Σ(C·v·f) / Σ(v·f)`.
   - `sensitivity.ts`: Three coherent parameter sets (Conservative, Base, Optimistic) producing `[min, max]` uncertainty ranges.
   - `emissions.ts`: Commute CO₂e savings, idling, trip chaining, and community multiplier.
   - `window.ts`: Best 2 h window (08:00–20:00) and worst 3 h avoid window.
   - `catalog.ts`, `impact.ts`, `select.ts`: 26-action catalog, impact evaluation, and ranking (top 14 with ≥ 2 per section).

3. **LLM & Guard Layer (`src/lib/llm/`)**:
   - `client.ts`: Confines `@google/genai` SDK calls behind the injectable `LlmClient` port (`geminiClient`); plan and chat routes depend on the port, not the SDK.
   - `tokens.ts`: Builds `{{token}}` map with units from engine outputs.
   - `guard.ts`: NFKC + `\p{Cf}` normalisation, token validation, Unicode digit/number-word blocking (EN + HI), unit/markup/medical/canary checks, script-level language check, and `unfaithfulNumbers` for chat.
   - `gemini.ts`: Structured JSON plan generation with 1 repair retry and deterministic `fallback.ts`.
   - `tools.ts`: `simulate_scenario` tool for `/api/chat`.

4. **UI (`src/app/`, `src/components/`, `src/i18n/`)**:
   - Mobile-first Next.js App Router pages (`/` Today, `/setup`, `/plan`, `/impact`, `/brief`, `/about`), `localStorage`-only profile storage, full EN/HI i18n, inline SVG charts with table fallback, and strict nonce CSP (`src/proxy.ts` + `next.config.ts`).
