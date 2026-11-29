# ADR 0004: Client-Side `localStorage` Profile Storage

## Status

Accepted

## Context

Storing household health conditions (asthma, pregnancy, cardiac) and home locations on a server creates privacy, compliance, and breach risks.

## Decision

Store the household profile exclusively in browser `localStorage` (`aircompass_profile_v1`). API routes are stateless and receive only the sanitized request payload needed for the current calculation.

## Consequences

Zero user database, zero PII at rest on the server, and instant "Delete my data" erasure.
