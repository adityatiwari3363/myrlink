import { contactSchema } from "@/lib/validation";
import {
  integrationConfigReady,
  readBoundedJson,
  RequestError,
  verifyOrigin,
} from "@/lib/security";
import { rateLimit, trustedClientIp } from "@/lib/rateLimit";
import { siteConfig } from "@/lib/siteConfig";
export const runtime = "nodejs";
export const maxDuration = 20;
const reply = (status: number, message: string, retryAfter?: number) =>
  Response.json(
    { message },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}),
      },
    },
  );
export async function POST(request: Request) {
  try {
    verifyOrigin(request);
    if (!integrationConfigReady())
      return reply(
        503,
        "Enquiries are temporarily unavailable. Please try again later.",
      );
    const ip = trustedClientIp(request);
    const ipLimit = await rateLimit(ip, "ip", 5, 600);
    if (!ipLimit.allowed)
      return reply(429, "Please wait before trying again.", ipLimit.retryAfter);
    const parsed = contactSchema.safeParse(await readBoundedJson(request));
    if (!parsed.success)
      return reply(400, "Please check your details and try again.");
    const data = parsed.data;
    if (data.website)
      return reply(200, "Thank you. Your enquiry has been received.");
    const emailLimit = await rateLimit(data.email, "email", 3, 3600);
    if (!emailLimit.allowed)
      return reply(
        429,
        "Please wait before trying again.",
        emailLimit.retryAfter,
      );
    const verification = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({
          secret: process.env.TURNSTILE_SECRET_KEY!,
          response: data.turnstileToken,
          ...(ip !== "local-development" ? { remoteip: ip } : {}),
        }),
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!verification.ok) throw new Error("Bot verification unavailable");
    const bot = (await verification.json()) as {
      success?: boolean;
      hostname?: string;
      action?: string;
    };
    const expectedHost = siteConfig.production
      ? new URL(siteConfig.url).hostname
      : "localhost";
    if (
      bot.success !== true ||
      bot.hostname !== expectedHost ||
      bot.action !== "contact"
    )
      return reply(400, "Please complete the verification and try again.");
    const delivery = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL,
        to: [process.env.CONTACT_TO_EMAIL],
        reply_to: data.email,
        subject: `Website enquiry: ${data.product}`,
        text: [
          `Name: ${data.name}`,
          `Email: ${data.email}`,
          `Phone: ${data.phone || "Not provided"}`,
          `Interest: ${data.product}`,
          "",
          data.message,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!delivery.ok) throw new Error("Delivery unavailable");
    return reply(200, "Thank you. Your enquiry has been received.");
  } catch (error) {
    if (error instanceof RequestError)
      return reply(error.status, "This request could not be accepted.");
    // No request bodies, provider responses, email addresses or secrets are logged.
    console.error(JSON.stringify({ event: "contact_unavailable" }));
    return reply(
      503,
      "Enquiries are temporarily unavailable. Please try again later.",
    );
  }
}
