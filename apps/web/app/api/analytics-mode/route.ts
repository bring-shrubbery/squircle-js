import { analyticsMode } from "@/lib/analytics-policy";

export const dynamic = "force-dynamic";

// Keep the decision private to this request. Never send the IP or country back.
export function GET(request: Request) {
  const country =
    process.env.VERCEL === "1"
      ? request.headers.get("x-vercel-ip-country")
      : null;
  const mode = analyticsMode(country, request.headers.get("sec-gpc") === "1");
  return Response.json(
    { mode },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
