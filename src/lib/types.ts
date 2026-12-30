export type CompanyLocaleContent = {
  name: string;
  slogan: string;
};

export type CompanySettings = {
  name: string;
  logoUrl: string;
  slogan: string;
  languages?: string[];
  localeContent?: Record<string, CompanyLocaleContent>;
};

/** Slug for a spoken language (preset or custom). */
export type SpokenLanguage = string;

/** Built-in or admin-created contact type slug, e.g. "phone", "line". */
export type ContactType = string;

export type ContactLink = {
  id: string;
  type: ContactType;
  value: string;
  label: string;
};

export type EmployeeLocaleContent = {
  name: string;
  bio: string;
  position: string;
};

export type Employee = {
  id: string;
  name: string;
  bio: string;
  position: string;
  localeContent?: Record<string, EmployeeLocaleContent>;
  departmentId: string;
  email: string;
  photoUrl: string;
  phone: string;
  telegram: string;
  facebook: string;
  tiktok: string;
  linkedin: string;
  contacts?: ContactLink[];
  spokenLanguages: SpokenLanguage[];
  slug: string;
  createdAt: string;
  updatedAt: string;
};

export type ContactTypeDef = {
  id: string;
  name: string;
  slug: string;
  builtin: boolean;
  kind: "phone" | "link";
  icon: string;
  createdAt: string;
};

export type CardPayload = {
  employee: Employee;
  company: CompanySettings;
  departmentName: string;
  departmentLocaleNames?: Record<string, string>;
  contactTypes?: ContactTypeDef[];
};
