import { z } from "zod";
import { searchPublic } from "@/lib/publicSearch";
import { authLimit } from "@/lib/auth/store";
import { trustedClientIp } from "@/lib/rateLimit";
const schema = z.strictObject({
  q: z.string().trim().min(2).max(160),
  locale: z.enum(["en", "ar"]).default("en"),
});
export async function GET(request: Request) {
  const reply = (body: unknown, status = 200) =>
    Response.json(body, {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...(status === 429 ? { "Retry-After": "60" } : {}),
      },
    });
  const params = new URL(request.url).searchParams;
  if ([...params.keys()].some((k) => params.getAll(k).length !== 1))
    return reply({ message: "Invalid search" }, 400);
  const parsed = schema.safeParse(Object.fromEntries(params));
  if (!parsed.success)
    return reply({ message: "Enter a search of 2 to 160 characters" }, 400);
  try {
    if (!(await authLimit("public-search:" + trustedClientIp(request), 60, 60)))
      return reply({ message: "Please try again shortly" }, 429);
    return reply({ results: searchPublic(parsed.data.q, parsed.data.locale) });
  } catch {
    return reply({ message: "Search is temporarily unavailable" }, 503);
  }
}
