# ADR 0003: Single-Zone Home-Air Mass-Balance Model

## Status

Accepted

## Context

Multi-room CFD or multi-zone airflow models require floorplans and HVAC specs that families cannot provide in a 30-second setup.

## Decision

Use an exact hourly analytical solution to a single-zone mass-balance ODE (`stepIndoor` in `src/lib/engine/indoor.ts`), parameterized by penetration `P`, deposition `k`, air exchange `a`, purifier ACH `q`, and cooking source `S`. Run every impact under three coherent parameter sets (`CONSERVATIVE`, `BASE`, `OPTIMISTIC`) to display `[min, max]` uncertainty ranges.

## Consequences

Fast (< 4 ms p95), transparent, and honest about uncertainty, while clearly disclosing the single-zone simplification.
