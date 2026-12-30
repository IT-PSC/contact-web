import { resolveEmployeeContacts } from "@/lib/contacts";
import type { CompanySettings, Employee } from "@/lib/types";

export type ContactPayload = {
  name: string;
  phones: string[];
  email: string;
  company: string;
  title: string;
  urls: string[];
  notes: string;
};

type NavigatorLike = {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
};

const DEFAULT_LANGUAGE_LABELS: Record<string, string> = {
  khmer: "Khmer",
  english: "English",
  chinese: "Chinese",
  vietnamese: "Vietnamese",
  thai: "Thai",
  french: "French",
  japanese: "Japanese",
  korean: "Korean",
};

function escapeVCard(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function ensureUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("t.me/")) return `https://${trimmed}`;
  if (trimmed.startsWith("wa.me/")) return `https://${trimmed}`;
  return `https://${trimmed}`;
}

function splitName(fullName: string): { family: string; given: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { family: "", given: "" };
  if (parts.length === 1) return { family: "", given: parts[0] };
  return {
    given: parts.slice(0, -1).join(" "),
    family: parts[parts.length - 1],
  };
}

function pushIfValue(lines: string[], prefix: string, value: string | undefined) {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return;
  lines.push(`${prefix}${escapeVCard(trimmed)}`);
}

function spokenLanguageLabel(code: string): string {
  const key = code.trim().toLowerCase();
  if (DEFAULT_LANGUAGE_LABELS[key]) return DEFAULT_LANGUAGE_LABELS[key];
  return key
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function phoneKey(value: string): string {
  return value.replace(/[^\d+]/g, "");
}

export function buildContactPayload(
  employee: Employee,
  company: CompanySettings,
): ContactPayload {
  const phones: string[] = [];
  const seenPhones = new Set<string>();
  const urls: string[] = [];
  const seenUrls = new Set<string>();

  const addPhone = (value: string | undefined) => {
    const phone = value?.trim() ?? "";
    const key = phoneKey(phone);
    if (!phone || !key || seenPhones.has(key)) return;
    seenPhones.add(key);
    phones.push(phone);
  };

  const addUrl = (value: string | undefined) => {
    const url = ensureUrl(value ?? "");
    if (!url || seenUrls.has(url.toLowerCase())) return;
    seenUrls.add(url.toLowerCase());
    urls.push(url);
  };

  for (const contact of resolveEmployeeContacts(employee)) {
    if (contact.type === "phone" || contact.type === "whatsapp") {
      addPhone(contact.value);
      continue;
    }
    addUrl(contact.value);
  }

  addPhone(employee.phone);

  const languageNote =
    employee.spokenLanguages.length > 0
      ? `Languages: ${employee.spokenLanguages.map(spokenLanguageLabel).join(", ")}`
      : "";
  const notes = [employee.bio.trim(), languageNote].filter(Boolean).join(" | ");

  return {
    name: employee.name.trim(),
    phones,
    email: employee.email.trim(),
    company: company.name.trim(),
    title: employee.position.trim(),
    urls,
    notes,
  };
}

export function buildContactVCard(
  employee: Employee,
  company: CompanySettings,
): string {
  const payload = buildContactPayload(employee, company);
  const { given, family } = splitName(payload.name);
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVCard(family)};${escapeVCard(given)};;;`,
    `FN:${escapeVCard(payload.name)}`,
  ];

  pushIfValue(lines, "ORG:", payload.company);
  pushIfValue(lines, "TITLE:", payload.title);
  pushIfValue(lines, "EMAIL;TYPE=INTERNET,WORK:", payload.email);

  for (const phone of payload.phones) {
    lines.push(`TEL;TYPE=CELL,VOICE:${escapeVCard(phone)}`);
  }

  for (const url of payload.urls) {
    lines.push(`URL:${escapeVCard(url)}`);
  }

  pushIfValue(lines, "NOTE:", payload.notes);
  lines.push("END:VCARD");
  return `${lines.join("\r\n")}\r\n`;
}

export function buildVCardDataUri(vcard: string): string {
  return `data:text/vcard;charset=utf-8,${encodeURIComponent(vcard)}`;
}

function encodeIntentValue(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, (char) => {
    return `%${char.charCodeAt(0).toString(16).toUpperCase()}`;
  });
}

export function buildAndroidContactIntentUrl(
  payload: ContactPayload,
  fallbackUrl: string,
): string {
  const extras: string[] = [
    "action=android.intent.action.INSERT",
    "type=vnd.android.cursor.dir/contact",
  ];

  const addExtra = (key: string, value: string | undefined) => {
    const trimmed = value?.trim() ?? "";
    if (!trimmed) return;
    extras.push(`S.${key}=${encodeIntentValue(trimmed)}`);
  };

  addExtra("name", payload.name);
  addExtra("phone", payload.phones[0]);
  addExtra("secondary_phone", payload.phones[1]);
  addExtra("tertiary_phone", payload.phones[2]);
  addExtra("email", payload.email);
  addExtra("company", payload.company);
  addExtra("job_title", payload.title);

  const noteParts = [
    payload.notes,
    payload.urls.length > 0 ? payload.urls.join(" ") : "",
  ].filter(Boolean);
  addExtra("notes", noteParts.join(" | "));
  addExtra("browser_fallback_url", fallbackUrl);

  return `intent:#Intent;${extras.join(";")};end`;
}

export function isIosDevice(nav: NavigatorLike = navigator): boolean {
  const ua = nav.userAgent ?? "";
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  return nav.platform === "MacIntel" && (nav.maxTouchPoints ?? 0) > 1;
}

export function isAndroidChromeBrowser(ua: string = navigator.userAgent): boolean {
  if (!/Android/i.test(ua)) return false;
  if (/HarmonyOS|OpenHarmony|ArkWeb|HuaweiBrowser/i.test(ua)) return false;
  if (/; wv\)|FBAN|FBAV|Instagram|Line\/|MicroMessenger|Telegram|WhatsApp/i.test(ua)) {
    return false;
  }
  if (/EdgA|OPR\/|SamsungBrowser|Firefox|UCBrowser|MiuiBrowser|HuaweiBrowser/i.test(ua)) {
    return false;
  }
  return /Chrome\/\d+/i.test(ua);
}

function absoluteUrl(path: string): string {
  return new URL(path, window.location.origin).href;
}

function openIosContactPreview(vcard: string) {
  window.location.assign(buildVCardDataUri(vcard));
}

function launchAndroidContactIntent(intentUrl: string, fallbackUrl: string) {
  let leftPage = false;
  const markLeft = () => {
    leftPage = true;
  };

  const onVisibility = () => {
    if (document.hidden) markLeft();
  };

  window.addEventListener("pagehide", markLeft);
  document.addEventListener("visibilitychange", onVisibility);

  window.location.href = intentUrl;

  window.setTimeout(() => {
    window.removeEventListener("pagehide", markLeft);
    document.removeEventListener("visibilitychange", onVisibility);
    if (!leftPage && !document.hidden) {
      window.location.href = fallbackUrl;
    }
  }, 1800);
}

export function handleAddToContactClick(
  event: {
    defaultPrevented: boolean;
    button: number;
    metaKey: boolean;
    ctrlKey: boolean;
    shiftKey: boolean;
    altKey: boolean;
    preventDefault: () => void;
  },
  input: {
    employee: Employee;
    company: CompanySettings;
    fallbackPath: string;
  },
) {
  if (event.defaultPrevented) return;
  if (event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  if (isIosDevice()) {
    event.preventDefault();
    openIosContactPreview(buildContactVCard(input.employee, input.company));
    return;
  }

  if (isAndroidChromeBrowser()) {
    event.preventDefault();
    const fallbackUrl = absoluteUrl(input.fallbackPath);
    launchAndroidContactIntent(
      buildAndroidContactIntentUrl(
        buildContactPayload(input.employee, input.company),
        fallbackUrl,
      ),
      fallbackUrl,
    );
  }
}
