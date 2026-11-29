import { NextResponse, type NextRequest } from "next/server";
import { fetchAirContext } from "@/lib/providers/openMeteo";
import { getDemoContext } from "@/lib/providers/demo";
import { ContextRequestSchema } from "@/lib/schemas";
import { parseApiJson } from "@/lib/security/apiGuard";

export async function POST(request: NextRequest) {
  const req = await parseApiJson(request, ContextRequestSchema);
  if (!req.ok) return req.response;

  if (req.data.demo) {
    return NextResponse.json(getDemoContext(), {
      headers: { "Cache-Control": "no-store" },
    });
  }

  try {
    const context = await fetchAirContext(req.data.lat, req.data.lon);
    return NextResponse.json(context, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    // Upstream outage must not break the demo: fall back to the recorded day and say so.
    console.error(
      "Context API upstream error:",
      err instanceof Error ? err.message : "unknown",
    );
    return NextResponse.json(getDemoContext(), {
      headers: { "Cache-Control": "no-store" },
    });
  }
}
