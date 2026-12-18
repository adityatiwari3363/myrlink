import { ImageResponse } from "next/og";
import { products } from "@/content/products";
import { legalPages } from "@/content/legal";
import { siteConfig } from "@/lib/siteConfig";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const titles = new Map<string, string>([
    ["home", "Good technology. Better business."],
    ["about", "Good solutions start with understanding."],
    ["contact", "What’s next for your business?"],
    ["thank-you", "Thanks for reaching out."],
    ...products.map((p) => [p.slug, p.title] as [string, string]),
    ...Object.entries(legalPages).map(
      ([key, p]) => [key, p.title] as [string, string],
    ),
  ]);
  const title = titles.get(slug);
  if (!title) return new Response("Not found", { status: 404 });
  // Fixed local brand asset, never a path supplied by the request.
  const mark = await readFile(
    join(process.cwd(), "public", "brand", "myrlink-wordmark.svg"),
  );
  return new ImageResponse(
    <div
      style={{
        background: "#161339",
        color: "#fafbf7",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: 80,
        justifyContent: "space-between",
      }}
    >
      <div
        style={{ fontSize: 32, display: "flex", alignItems: "center", gap: 24 }}
      >
        <div
          style={{
            width: 70,
            height: 80,
            position: "relative",
            display: "flex",
            overflow: "hidden",
          }}
        >
          {/* Fixed local image rendered by Satori, not a browser img element. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`data:image/svg+xml;base64,${mark.toString("base64")}`}
            alt=""
            width={200}
            height={200}
            style={{
              position: "absolute",
              left: -66,
              top: -60,
              maxWidth: 200,
            }}
          />
        </div>
        {siteConfig.name}
      </div>
      <div
        style={{
          fontSize: 74,
          lineHeight: 1.06,
          maxWidth: 1000,
          display: "flex",
        }}
      >
        {title}
      </div>
      <div style={{ fontSize: 23, color: "#ece727", display: "flex" }}>
        Communication. Surveillance. Software. Digital invoicing.
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
