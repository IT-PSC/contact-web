import type {
  CompanyLocaleContent,
  CompanySettings,
  Employee,
  EmployeeLocaleContent,
} from "@/lib/types";

export type DepartmentNameSource = {
  name?: string;
  localeNames?: Record<string, string>;
};

export const CARD_LANG_ALIASES: Record<"en" | "km" | "zh", string[]> = {
  en: ["english", "en"],
  km: ["khmer", "km", "cambodian"],
  zh: ["chinese", "zh", "mandarin"],
};

export function resolveEmployeeLocale(
  employee: Pick<Employee, "name" | "bio" | "position" | "localeContent">,
  cardLang: "en" | "km" | "zh" | string,
): EmployeeLocaleContent {
  const content = employee.localeContent ?? {};
  const aliases =
    cardLang in CARD_LANG_ALIASES
      ? CARD_LANG_ALIASES[cardLang as "en" | "km" | "zh"]
      : [cardLang];

  for (const slug of aliases) {
    const localized = content[slug];
    if (localized?.name?.trim() || localized?.bio?.trim() || localized?.position?.trim()) {
      return {
        name: localized.name?.trim() || employee.name,
        bio: localized.bio?.trim() || employee.bio,
        position: localized.position?.trim() || employee.position,
      };
    }
  }

  const direct = content[cardLang];
  if (direct) {
    return {
      name: direct.name?.trim() || employee.name,
      bio: direct.bio?.trim() || employee.bio,
      position: direct.position?.trim() || employee.position,
    };
  }

  return {
    name: employee.name,
    bio: employee.bio,
    position: employee.position,
  };
}

export function resolveDepartmentName(
  source: DepartmentNameSource | null | undefined,
  cardLang: "en" | "km" | "zh" | string,
  fallback = "—",
): string {
  if (!source) return fallback;
  const names = source.localeNames ?? {};
  const aliases =
    cardLang in CARD_LANG_ALIASES
      ? CARD_LANG_ALIASES[cardLang as "en" | "km" | "zh"]
      : [cardLang];

  for (const slug of aliases) {
    if (names[slug]?.trim()) return names[slug].trim();
  }
  if (names[cardLang]?.trim()) return names[cardLang].trim();
  return source.name?.trim() || fallback;
}

export function resolveCompanyLocale(
  company: Pick<CompanySettings, "name" | "slogan" | "localeContent">,
  cardLang: "en" | "km" | "zh" | string,
): CompanyLocaleContent {
  const content = company.localeContent ?? {};
  const aliases =
    cardLang in CARD_LANG_ALIASES
      ? CARD_LANG_ALIASES[cardLang as "en" | "km" | "zh"]
      : [cardLang];

  for (const slug of aliases) {
    const localized = content[slug];
    if (localized?.name?.trim() || localized?.slogan?.trim()) {
      return {
        name: localized.name?.trim() || company.name,
        slogan: localized.slogan?.trim() || company.slogan,
      };
    }
  }

  const direct = content[cardLang];
  if (direct) {
    return {
      name: direct.name?.trim() || company.name,
      slogan: direct.slogan?.trim() || company.slogan,
    };
  }

  return {
    name: company.name,
    slogan: company.slogan,
  };
}
