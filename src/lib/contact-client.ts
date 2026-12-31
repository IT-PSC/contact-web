export function isIosContactClient(userAgent: string | null | undefined): boolean {
  return /iPhone|iPad|iPod/i.test(userAgent ?? "");
}

export function isAndroidContactClient(
  userAgent: string | null | undefined,
): boolean {
  const ua = userAgent ?? "";
  if (isIosContactClient(ua)) return false;
  return /Android|HarmonyOS|OpenHarmony|HuaweiBrowser|ArkWeb|HUAWEI|HONOR/i.test(
    ua,
  );
}

export function vcardContentDisposition(
  userAgent: string | null | undefined,
): "inline" | "attachment" {
  // iPhone Safari previews inline vCards in the native Contacts sheet.
  // Android browsers import more reliably when the .vcf file is downloaded.
  return isIosContactClient(userAgent) ? "inline" : "attachment";
}

export function vcardResponseHeaders(
  filename: string,
  userAgent: string | null | undefined,
): Record<string, string> {
  const safeName = filename.replace(/["\r\n]/g, "") || "contact.vcf";
  return {
    "Content-Type": "text/vcard; charset=utf-8",
    "Content-Disposition": `${vcardContentDisposition(userAgent)}; filename="${safeName}"`,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };
}
