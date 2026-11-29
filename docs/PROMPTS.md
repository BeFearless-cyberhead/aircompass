# Prompts & Guard Design

## System Prompts

1. **`PLAN_SYSTEM_PROMPT` (`src/lib/llm/prompt.ts`)**:
   - **Goal:** Select 5–8 actions from 14 engine-ranked candidates, order them by household priority, explain _why_ for the specific family, flag trade-offs honestly, and write member-specific notes in English or Hindi.
   - **Constraints:** Embeds `CANARY-7f3a91` for leak detection. Forbids emitting raw digits or number words — every figure must be referenced via `{{token}}` keys that render with units. Forbids medical advice/diagnosis.
   - **Eval:** Tested offline across 12 personas in `evals/personas.json` (`npm run eval`).

2. **`CHAT_SYSTEM_PROMPT` (`src/lib/llm/prompt.ts`)**:
   - **Goal:** Answer user what-if questions using only supplied facts and the `simulate_scenario` tool (up to 2 tool rounds).
   - **Constraints:** Embeds `CANARY-7f3a91`. Never invents numbers (`unfaithfulNumbers()` verifies every number in the final response against context facts and tool outputs). Declines non-air-quality topics and medical advice.
   - **Eval:** Verified by `tests/api/routes.test.ts` and `tests/security/guard.test.ts`.
