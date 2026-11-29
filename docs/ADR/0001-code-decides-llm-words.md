# ADR 0001: Code Decides, LLM Words

## Status

Accepted

## Context

Air quality guidance involves numeric health thresholds (EPA AQI, CPCB NAQI), indoor particle physics, and exposure trade-offs. LLMs hallucinate arithmetic and invent plausible-sounding reductions.

## Decision

A deterministic, unit-tested TypeScript engine (`src/lib/engine/*`) computes every number, applicability filter, impact range, and CO₂e estimate. Gemini selects and orders from ranked candidates, explains trade-offs in context, and writes member-specific guidance in English or Hindi. If Gemini is unavailable or fails validation, a deterministic fallback plan (`src/lib/llm/fallback.ts`) renders the top-ranked actions.

## Consequences

All numeric claims are reproducible, oracle-tested, and safe under model outages or quota limits.
