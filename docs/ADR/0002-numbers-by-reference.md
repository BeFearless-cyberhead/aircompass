# ADR 0002: Numbers by Reference (`{{tokens}}`)

## Status

Accepted

## Context

Even when supplied with engine numbers, an LLM can misquote, round inconsistently, or invent figures.

## Decision

In `/api/plan`, the model is forbidden from emitting raw digits or number words. Instead, it references engine outputs via `{{token}}` placeholders (which render with their units, e.g., `38 %`, `13:00`). Output is checked by `findViolations()` in `src/lib/llm/guard.ts` after NFKC + `\p{Cf}` normalisation. Hindi output uses Devanagari script with Latin digits.

## Consequences

Every number displayed on a plan card comes verbatim from the engine. One repair retry is allowed before falling back to the engine plan.
