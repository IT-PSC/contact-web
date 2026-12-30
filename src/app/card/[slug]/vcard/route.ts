import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

function isMobileContactClient(userAgent: string | null): boolean {
  return /Android|iPhone|iPad|iPod|Mobile|Huawei|HarmonyOS/i.test(userAgent ?? "");
}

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
  const disposition = isMobileContactClient(request.headers.get("user-agent"))
    ? "inline"
    : "attachment";

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `${disposition}; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
