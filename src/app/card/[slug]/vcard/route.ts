import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/api";
import { vcardResponseHeaders } from "@/lib/contact-client";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const { slug } = await params;
  const backend = getBackendApiUrl();

  let upstream: Response;
  try {
    upstream = await fetch(
      `${backend}/api/public/cards/${encodeURIComponent(slug)}/vcard`,
      {
        cache: "no-store",
        headers: {
          "user-agent": request.headers.get("user-agent") ?? "",
        },
      },
    );
  } catch {
    return new NextResponse("Cannot reach backend", { status: 502 });
  }

  if (!upstream.ok) {
    return new NextResponse(
      upstream.status === 404 ? "Contact not found" : "Cannot load contact",
      { status: upstream.status },
    );
  }

  const body = await upstream.text();
  const filename = `${slug || "contact"}.vcf`;

  return new NextResponse(body, {
    status: 200,
    headers: vcardResponseHeaders(filename, request.headers.get("user-agent")),
  });
}
