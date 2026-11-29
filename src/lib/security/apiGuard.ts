import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";
import { checkRateLimit } from "./rateLimit";

type ParseResult<T> =
  { ok: true; data: T } | { ok: false; response: NextResponse };

/**
 * Shared guard for JSON POST routes: enforces per-IP rate limit, JSON Content-Type,
 * UTF-8 body byte limit, valid JSON, and strict Zod schema validation.
 */
export async function parseApiJson<T>(
  request: NextRequest,
  schema: z.ZodType<T>,
  maxBytes = 8192,
): Promise<ParseResult<T>> {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Too many requests" },
        { status: 429, headers: { "Retry-After": "2" } },
      ),
    };
  }

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Content-Type must be application/json" },
        { status: 415 },
      ),
    };
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (new TextEncoder().encode(text).length > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Request too large" },
          { status: 413 },
        ),
      };
    }
    body = JSON.parse(text);
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 },
      ),
    };
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Invalid request", details: parsed.error.issues },
        { status: 400 },
      ),
    };
  }

  return { ok: true, data: parsed.data };
}
