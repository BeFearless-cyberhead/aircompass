import { NextResponse, type NextRequest } from "next/server";
import { generatePlan } from "@/lib/llm/gemini";
import { recordLlmCall, isLlmAvailable } from "@/lib/security/rateLimit";
import { PlanRequestSchema } from "@/lib/schemas";
import { geminiClient } from "@/lib/llm/client";
import { sanitize } from "@/lib/security/sanitize";
import { parseApiJson } from "@/lib/security/apiGuard";

export async function POST(request: NextRequest) {
  const req = await parseApiJson(request, PlanRequestSchema);
  if (!req.ok) return req.response;

  const profile = {
    ...req.data.profile,
    ...(req.data.profile.notes !== undefined
      ? { notes: sanitize(req.data.profile.notes) }
      : {}),
  };

  // The daily model-call cap is a cost ceiling, never a correctness gate:
  // when it is reached the deterministic engine plan is returned with a badge.
  const useLlm = isLlmAvailable() && geminiClient.isAvailable();
  if (useLlm) recordLlmCall();

  try {
    const result = await generatePlan(profile, req.data.context, { useLlm });
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error(
      "Plan API error:",
      err instanceof Error ? err.message : "unknown",
    );
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
