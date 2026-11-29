# ADR 0005: Nonce CSP Level Reached (L1)

## Status

Accepted

## Context

Next.js 16 `create-next-app` defaults (`cacheComponents` and `partialPrefetching`) break nonce CSP hydration in production, and inline `style={{}}` attributes are blocked by `style-src 'nonce-...'`.

## Decision

Reach **L1** (strictest level):

- `cacheComponents` and `partialPrefetching` kept OFF in `next.config.ts`.
- Dynamic pages call `await connection()` so `src/proxy.ts` attaches a unique per-request nonce to both `script-src` (`'strict-dynamic'`) and `style-src`.
- Zero inline `style={{}}` attributes in components; all charts and bars use Tailwind classes and SVG presentation attributes.

## Consequences

All 6 checks in `tests/e2e/csp.spec.ts` pass on the Next.js production build without relaxing `script-src` or `style-src-attr`.
