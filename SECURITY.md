# Security & Privacy

## Privacy Guarantees

- **No accounts, no server-side profile storage:** Household profiles live solely in browser `localStorage` (`aircompass_profile_v1`). A "Delete my data" button clears all stored keys.
- **No PII in logs:** Server logs never record profiles or raw IP addresses.
- **Location on explicit action only:** Geolocation is requested only when the user clicks "Use my location".
- **No third-party scripts or analytics.**

## Controls

- **Server-only secrets:** `GEMINI_API_KEY` is read only in server modules (`src/lib/llm/client.ts`), never prefixed with `NEXT_PUBLIC_`.
- **Strict input validation:** Every API route (`/api/context`, `/api/plan`, `/api/chat`) enforces an 8 KB body cap and `.strict()` Zod schemas (`src/lib/schemas.ts`). User `notes` are length-capped (≤ 300 chars), control-character-stripped (`src/lib/security/sanitize.ts`), and wrapped in `<user_note>` data delimiters.
- **Output guard:** LLM plan outputs must pass Zod `.strict()`, candidate ID allow-listing, `findViolations()` (blocking raw digits, number words, units, markup/links, medical claims, and prompt canary `CANARY-7f3a91`), and script-level `languageOk()`. Chat outputs are checked with `unfaithfulNumbers()` against engine facts and tool results.
- **Rate limiting & daily cap (`src/lib/security/rateLimit.ts`):** Per-IP token bucket (hashed IP, in-memory) and `DAILY_LLM_CAP` degrade gracefully to the deterministic engine plan. Defaults are 10 tokens with a 1 token/second refill; `RATE_LIMIT_MAX_TOKENS` and `RATE_LIMIT_REFILL_PER_SEC` can override them (e2e raises the budget only in its own web server). _Note: on serverless platforms (e.g., Vercel), in-memory rate limits are per-instance and best-effort._
- **CSP & Security Headers:**
  - `src/proxy.ts` issues a per-request cryptographic nonce CSP (`script-src 'self' 'nonce-...' 'strict-dynamic'`, `style-src 'self' 'nonce-...'` in production, `object-src 'none'`, `frame-ancestors 'none'`).
  - `next.config.ts` sets `poweredByHeader: false` and static headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: geolocation=(self), camera=(), microphone=()`, `Cross-Origin-Opener-Policy: same-origin`) on all routes including `/api/*`.
  - No `dangerouslySetInnerHTML` and no inline `style={{}}` attributes anywhere in the codebase.

## Threat Table (STRIDE-lite)

| Threat                                 | Mitigation                                                                                                                          | Verification                                                              |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| **Prompt injection** (`notes` or chat) | `<user_note>` / `<user_question>` delimiters, `.strict()` schema, `simulate_scenario` is the only tool, output guard + canary check | `tests/security/guard.corpus.json`, `evals/` persona `p10-injection-note` |
| **API key leakage**                    | `GEMINI_API_KEY` server-only, `.env.local` gitignored                                                                               | Bundle grep / static analysis                                             |
| **Abuse / cost spike**                 | 8 KB body limit, per-IP token bucket, `DAILY_LLM_CAP` degrading to engine fallback                                                  | `tests/security/rateLimit.test.ts`, `tests/api/routes.test.ts`            |
| **XSS / injection**                    | Nonce CSP (`strict-dynamic`), React escaping, no `dangerouslySetInnerHTML`, markup/URL guard rule                                   | `tests/e2e/csp.spec.ts`, `tests/security/guard.test.ts`                   |
| **SSRF**                               | Fixed Open-Meteo host allow-list, no user-supplied URLs, 5 s timeout, Zod response validation                                       | `src/lib/providers/*`, `tests/unit/providers.test.ts`                     |
| **Privacy leak**                       | `localStorage`-only profiles, hashed IP in rate limiter, no analytics                                                               | `src/components/AirCompassProvider.tsx`                                   |

## Supply Chain & Audit Note

- Production dependencies (`npm audit --omit=dev --audit-level=high`) have **0** high/critical findings.
- Dev-only dependency `tinypool` (via `vitest` 3.x) has a known advisory; `vitest` 3.x is retained because `@stryker-mutator/vitest-runner` peer-depends on `vitest@^3`. Revisit when Stryker supports `vitest` 5.
