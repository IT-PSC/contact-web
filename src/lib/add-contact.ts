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

const ADD_CONTACT_LOG = "[add-contact]";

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

function logAddContact(message: string, details?: unknown) {
  if (details === undefined) {
    console.info(`${ADD_CONTACT_LOG} ${message}`);
    return;
  }
  console.info(`${ADD_CONTACT_LOG} ${message}`, details);
}

function warnAddContact(message: string, details?: unknown) {
  if (details === undefined) {
    console.warn(`${ADD_CONTACT_LOG} ${message}`);
    return;
  }
  console.warn(`${ADD_CONTACT_LOG} ${message}`, details);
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
    "category=android.intent.category.DEFAULT",
    "type=vnd.android.cursor.dir/contact",
  ];

  const addExtra = (key: string, value: string | undefined) => {
    const trimmed = value?.trim() ?? "";
    if (!trimmed) return;
    extras.push(`S.${key}=${encodeIntentValue(trimmed)}`);
  };

  addExtra("name", payload.name);
  addExtra("phone", payload.phones[0]);
  if (payload.phones[0]?.trim()) {
    extras.push("i.phone_type=2");
  }
  addExtra("secondary_phone", payload.phones[1]);
  addExtra("tertiary_phone", payload.phones[2]);
  addExtra("email", payload.email);
  if (payload.email.trim()) {
    extras.push("i.email_type=2");
  }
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

export function isIosUserAgent(ua: string): boolean {
  return /iPhone|iPad|iPod/i.test(ua);
}

export function isAndroidContactClient(ua: string = navigator.userAgent): boolean {
  return /Android|HarmonyOS|OpenHarmony|HuaweiBrowser|ArkWeb/i.test(ua);
}

export function isAndroidNativeApp(ua: string = navigator.userAgent): boolean {
  return /SANDAIContactApp/i.test(ua);
}

type AndroidContactBridge = {
  openAddContact: (payloadJson: string) => string;
};

type AndroidContactBridgeResult = {
  ok: boolean;
  error?: string;
};

function getAndroidContactBridge(): AndroidContactBridge | null {
  if (typeof window === "undefined") return null;
  const bridge = (
    window as Window & { AndroidContactBridge?: AndroidContactBridge }
  ).AndroidContactBridge;
  if (!bridge || typeof bridge.openAddContact !== "function") return null;
  return bridge;
}

function parseAndroidBridgeResult(raw: string): AndroidContactBridgeResult {
  try {
    const parsed = JSON.parse(raw) as AndroidContactBridgeResult;
    if (typeof parsed?.ok === "boolean") return parsed;
  } catch {
    // The native bridge always returns JSON; treat anything else as failure.
  }
  return { ok: false, error: "invalid_bridge_response" };
}

function nativeBridgeErrorMessage(error?: string): string {
  switch (error) {
    case "missing_fields":
      return "This card does not include enough contact information to save.";
    case "untrusted_origin":
      return "This page is not allowed to open Contacts.";
    case "contacts_unavailable":
      return "The Contacts app is not available on this device.";
    case "invalid_payload":
    case "invalid_bridge_response":
      return "This card could not be read. Try again.";
    case "bridge_unavailable":
      return "Open this card in the SANDAI Contact app to save it to Contacts.";
    default:
      return "Contacts could not be opened. Try again.";
  }
}

function openNativeAndroidContact(
  employee: Employee,
  company: CompanySettings,
): AndroidContactBridgeResult {
  const bridge = getAndroidContactBridge();
  if (!bridge) {
    return { ok: false, error: "bridge_unavailable" };
  }

  const payload = buildContactPayload(employee, company);
  const raw = bridge.openAddContact(
    JSON.stringify({
      name: payload.name,
      phones: payload.phones,
      email: payload.email,
      company: payload.company,
      title: payload.title,
      notes: payload.notes,
    }),
  );
  return parseAndroidBridgeResult(raw);
}

export function isHuaweiOrHarmonyClient(ua: string): boolean {
  return /HuaweiBrowser|HarmonyOS|OpenHarmony|ArkWeb|HUAWEI|HONOR/i.test(ua);
}

export function describeAddContactClient(ua: string, nav?: NavigatorLike) {
  const ios = nav ? isIosDevice(nav) : isIosUserAgent(ua);
  const nativeApp = !ios && isAndroidNativeApp(ua);
  const android = !ios && (nativeApp || isAndroidContactClient(ua));
  return {
    userAgent: ua,
    ios,
    android,
    nativeApp,
    nativeBridge: typeof window !== "undefined" && !!getAndroidContactBridge(),
    huaweiOrHarmony: isHuaweiOrHarmonyClient(ua),
    desktop: !ios && !android,
  };
}

function openIosContactPreview(vcard: string) {
  window.location.assign(buildVCardDataUri(vcard));
}

function watchAndroidIntentLaunch(intentUrl: string) {
  const startedAt = Date.now();
  const timer = window.setTimeout(() => {
    if (document.visibilityState === "hidden") {
      logAddContact("page hidden after intent launch; Contacts may have opened", {
        elapsedMs: Date.now() - startedAt,
        intentUrl,
      });
      return;
    }

    warnAddContact(
      "page still visible after intent launch; browser may have blocked intent:// or Contacts INSERT is not available from the browser",
      {
        elapsedMs: Date.now() - startedAt,
        intentUrl,
        userAgent: navigator.userAgent,
        huaweiOrHarmony: isHuaweiOrHarmonyClient(navigator.userAgent),
      },
    );
  }, 1600);

  const onHide = () => {
    window.clearTimeout(timer);
    logAddContact("page hidden after intent launch; Contacts may have opened", {
      elapsedMs: Date.now() - startedAt,
      intentUrl,
    });
    document.removeEventListener("visibilitychange", onHide);
    window.removeEventListener("pagehide", onHide);
  };

  document.addEventListener("visibilitychange", onHide);
  window.addEventListener("pagehide", onHide);
}

export function resolveAddToContactHref(
  employee: Employee,
  company: CompanySettings,
  fallbackPath: string,
  pageUrl?: string,
): string {
  if (typeof window === "undefined" && !pageUrl) return fallbackPath;

  const ua =
    typeof navigator === "undefined" ? "" : navigator.userAgent;
  if (typeof navigator !== "undefined" && isIosDevice()) return fallbackPath;
  if (isAndroidNativeApp(ua) || getAndroidContactBridge()) {
    return "#add-to-contact";
  }
  if (!isAndroidContactClient(ua)) return fallbackPath;

  return buildAndroidContactIntentUrl(
    buildContactPayload(employee, company),
    pageUrl || window.location.href,
  );
}

export function buildServerAddToContactHref(input: {
  employee: Employee;
  company: CompanySettings;
  fallbackPath: string;
  userAgent: string;
  pageUrl: string;
}): string {
  if (isIosUserAgent(input.userAgent)) return input.fallbackPath;
  if (isAndroidNativeApp(input.userAgent)) return "#add-to-contact";
  if (!isAndroidContactClient(input.userAgent)) return input.fallbackPath;

  return buildAndroidContactIntentUrl(
    buildContactPayload(input.employee, input.company),
    input.pageUrl,
  );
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
    currentTarget?: EventTarget | null;
  },
  input: {
    employee: Employee;
    company: CompanySettings;
    fallbackPath: string;
  },
) {
  const ua = navigator.userAgent;
  const client = describeAddContactClient(ua, navigator);
  const currentHref =
    event.currentTarget instanceof HTMLAnchorElement
      ? event.currentTarget.getAttribute("href")
      : null;

  logAddContact("button clicked", {
    defaultPrevented: event.defaultPrevented,
    button: event.button,
    currentHref,
    fallbackPath: input.fallbackPath,
  });
  logAddContact("device/browser detected", client);

  if (event.defaultPrevented) {
    warnAddContact("click already prevented before handler ran");
    return;
  }
  if (event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  if (client.ios) {
    event.preventDefault();
    logAddContact("iOS vCard handoff attempted");
    try {
      openIosContactPreview(buildContactVCard(input.employee, input.company));
    } catch (error) {
      warnAddContact("iOS vCard handoff failed", error);
    }
    return;
  }

  if (client.nativeBridge || client.nativeApp || getAndroidContactBridge()) {
    event.preventDefault();
    logAddContact("native Android bridge launch attempted");
    try {
      const result = openNativeAndroidContact(input.employee, input.company);
      if (result.ok) {
        logAddContact("native Android Contacts editor requested", result);
      } else {
        warnAddContact("native Android Contacts launch failed", result);
        window.alert(nativeBridgeErrorMessage(result.error));
      }
    } catch (error) {
      warnAddContact("native Android bridge threw", error);
      window.alert(nativeBridgeErrorMessage());
    }
    return;
  }

  if (client.android) {
    const intentUrl = buildAndroidContactIntentUrl(
      buildContactPayload(input.employee, input.company),
      window.location.href,
    );
    logAddContact("intent URL generated", intentUrl);

    if (client.huaweiOrHarmony) {
      warnAddContact(
        "Huawei/HarmonyOS browser detected; intent:// is often unsupported, and HarmonyOS Contacts has no public browser deep link",
      );
    }

    if (currentHref?.startsWith("intent:")) {
      logAddContact("intent launch attempted via native anchor click", intentUrl);
      watchAndroidIntentLaunch(intentUrl);
      return;
    }

    event.preventDefault();
    logAddContact("intent launch attempted via click handler", intentUrl);
    try {
      window.location.href = intentUrl;
      watchAndroidIntentLaunch(intentUrl);
    } catch (error) {
      warnAddContact("intent launch threw", error);
    }
    return;
  }

  logAddContact("desktop/unsupported mobile client; using vCard href", {
    currentHref,
    fallbackPath: input.fallbackPath,
  });
}
