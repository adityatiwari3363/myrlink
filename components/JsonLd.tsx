import { headers } from "next/headers";
import { serializeJsonLd, type StructuredData } from "@/lib/schema";
export async function JsonLd({
  data,
}: {
  data: StructuredData | StructuredData[];
}) {
  const nonce = (await headers()).get("x-nonce") || undefined;
  return (
    <script
      type="application/ld+json"
      nonce={nonce}
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
