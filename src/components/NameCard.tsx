"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { mediaUrl, vcardUrl } from "@/lib/api";
import {
  contactDisplayLabel,
  contactHref,
  resolveEmployeeContacts,
} from "@/lib/contacts";
import {
  resolveCompanyLocale,
  resolveDepartmentName,
  resolveEmployeeLocale,
} from "@/lib/locale-content";
import { contactIconForType } from "@/lib/contact-icons";
import type { CompanySettings, ContactTypeDef, Employee } from "@/lib/types";
import { ContactTypeIcon } from "./ContactTypeIcon";

/** Reveal child animations when scrolled into view */
function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const targets = Array.from(
      root.querySelectorAll<HTMLElement>(
        ".nc-anim, .nc-anim-scale, .nc-cta-pulse",
      ),
    );

    if (targets.length === 0) return;

    const reveal = (el: HTMLElement) => el.classList.add("nc-in");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      targets.forEach(reveal);
      return;
    }

    root.classList.add("nc-ready");

    const isInView = (el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      const viewHeight = window.innerHeight || document.documentElement.clientHeight;
      return rect.bottom > 0 && rect.top < viewHeight && rect.height > 0;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reveal(entry.target as HTMLElement);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px 12% 0px" },
    );

    targets.forEach((el) => {
      if (isInView(el)) {
        reveal(el);
        return;
      }
      observer.observe(el);
    });

    return () => {
      observer.disconnect();
      root.classList.remove("nc-ready");
    };
  }, []);

  return ref;
}

type Lang = "km" | "en" | "zh";

const labels: Record<
  Lang,
  {
    hello: string;
    intro: string;
    name: string;
    position: string;
    department: string;
    email: string;
    personalContact: string;
    language: string;
    addToContact: string;
    androidContactHint: string;
    languages: { km: string; en: string; zh: string };
  }
> = {
  en: {
    hello: "HELLO!",
    intro: "I'm",
    name: "NAME",
    position: "POSITION",
    department: "DEPARTMENT",
    email: "EMAIL",
    personalContact: "PERSONAL CONTACT",
    language: "LANGUAGE",
    addToContact: "Add To Contact",
    androidContactHint:
      "If a contact file downloads, tap it and choose Contacts.",
    languages: { km: "Khmer", en: "English", zh: "Chinese" },
  },
  km: {
    hello: "សួស្តី!",
    intro: "ខ្ញុំឈ្មោះ",
    name: "ឈ្មោះ",
    position: "មុខតំណែង",
    department: "ផ្នែក",
    email: "អ៊ីមែល",
    personalContact: "ទំនាក់ទំនងផ្ទាល់ខ្លួន",
    language: "ភាសា",
    addToContact: "បញ្ចូលទំនាក់ទំនង",
    androidContactHint:
      "ប្រសិនបើឯកសារទំនាក់ទំនងត្រូវបានទាញយក សូមចុចវា ហើយជ្រើសរើសទំនាក់ទំនង។",
    languages: { km: "ខ្មែរ", en: "អង់គ្លេស", zh: "ចិន" },
  },
  zh: {
    hello: "你好！",
    intro: "我是",
    name: "姓名",
    position: "职位",
    department: "部门",
    email: "邮箱",
    personalContact: "个人联系方式",
    language: "语言",
    addToContact: "添加到通讯录",
    androidContactHint: "如果下载了联系人文件，请点击该文件并选择通讯录。",
    languages: { km: "高棉语", en: "英语", zh: "中文" },
  },
};

type Props = {
  employee: Employee;
  company: CompanySettings;
  departmentName: string;
  departmentLocaleNames?: Record<string, string>;
  contactTypes?: ContactTypeDef[];
  initialAddToContactHref?: string;
  showAndroidContactHint?: boolean;
};

function SloganText({ slogan }: { slogan: string }) {
  const words = slogan.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  // Pair words into lines: "SMART STRATEGY" / "STRONGER TOMORROW"
  const lines: string[][] = [];
  for (let i = 0; i < words.length; i += 2) {
    lines.push(words.slice(i, i + 2));
  }

  return (
    <p className="font-headline relative w-full text-center text-[28.4px] font-bold uppercase leading-[1.2] tracking-[0.1em]">
      {lines.map((line, lineIndex) => (
        <span key={`line-${lineIndex}`} className="block">
          {line.map((word, wordIndex) => (
            <span key={`${word}-${wordIndex}`}>
              <span
                className={
                  wordIndex === 0 ? "text-[#D89C13]" : "text-white"
                }
              >
                {word}
              </span>
              {wordIndex < line.length - 1 ? " " : ""}
            </span>
          ))}
        </span>
      ))}
    </p>
  );
}

function BioText({ bio }: { bio: string }) {
  const words = bio.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  return (
    <p className="font-headline mx-auto mt-1 max-w-[380px] px-1 text-[18px] font-normal leading-[1.35] text-white">
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span
            className={
              index % 3 === 1
                ? "font-semibold text-[#D89C13]"
                : "font-normal"
            }
          >
            {word}
          </span>
          {index < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}

/** Glass pill matching design image 2 — soft horizontal glass gradient */
function GlassPill({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`items-center rounded-full border border-white/30 px-4 py-2 backdrop-blur-[8px] ${className.includes("grid") ? "" : "flex"} ${className}`}
      style={{
        background:
          "linear-gradient(90deg, rgba(55,55,55,0.55) 0%, rgba(130,130,130,0.42) 48%, rgba(55,55,55,0.55) 100%)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.32), inset 0 -1px 0 rgba(0,0,0,0.25), 0 0 0 0.5px rgba(255,255,255,0.12)",
      }}
    >
      {children}
    </div>
  );
}

const TEMPLATE_BG = "/backgrounds/sandai-namecard-template-02.jpg";
const CARD_WIDTH = 430;

/** Keep the 430px desktop card design and scale it to the phone width. */
function NameCardScaler({ children }: { children: ReactNode }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [frameHeight, setFrameHeight] = useState<number>();

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const inner = innerRef.current;
    if (!frame || !inner) return;

    const update = () => {
      const available = frame.clientWidth;
      const nextScale = available > 0 ? Math.min(1, available / CARD_WIDTH) : 1;
      setScale(nextScale);
      setFrameHeight(inner.offsetHeight * nextScale);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    observer.observe(inner);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={frameRef}
      className="relative mx-auto w-full max-w-[430px]"
      style={{ height: frameHeight }}
    >
      <div
        ref={innerRef}
        style={{
          width: CARD_WIDTH,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        {children}
      </div>
    </div>
  );
}

function InfoPill({
  label,
  value,
  delayClass,
}: {
  label: string;
  value: string;
  delayClass: string;
}) {
  return (
    <div
      className={`nc-anim grid min-h-[42px] grid-cols-[7.25rem_minmax(0,1fr)] items-center rounded-full border border-white/25 px-4 py-2 ${delayClass}`}
      style={{
        background:
          "linear-gradient(90deg, rgba(62,62,62,0.78) 0%, rgba(88,88,88,0.7) 50%, rgba(62,62,62,0.78) 100%)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.2)",
      }}
    >
      <span className="font-headline whitespace-nowrap text-left text-[15px] font-semibold uppercase tracking-[0.04em] text-white">
        {label}:
      </span>
      <span className="font-headline min-w-0 whitespace-nowrap text-center text-[16px] font-semibold leading-tight text-white">
        {value}
      </span>
    </div>
  );
}

export function NameCard({
  employee,
  company,
  departmentName,
  departmentLocaleNames,
  contactTypes,
  initialAddToContactHref,
  showAndroidContactHint = false,
}: Props) {
  const [lang, setLang] = useState<Lang>("en");
  const addToContactHref = initialAddToContactHref || vcardUrl(employee.slug);
  const t = labels[lang];

  const logoSrc = mediaUrl(company.logoUrl) || "/sandai-logo.png";
  const photoSrc = mediaUrl(employee.photoUrl);

  const contacts = useMemo(
    () =>
      resolveEmployeeContacts(employee).map((item) => ({
        type: item.type,
        icon: contactIconForType(item.type, contactTypes),
        label: contactDisplayLabel(item),
        href: contactHref(item),
      })),
    [contactTypes, employee],
  );

  const localized = useMemo(
    () => resolveEmployeeLocale(employee, lang),
    [employee, lang],
  );

  const localizedDepartment = useMemo(
    () =>
      resolveDepartmentName(
        { name: departmentName, localeNames: departmentLocaleNames },
        lang,
        departmentName,
      ),
    [departmentLocaleNames, departmentName, lang],
  );

  const localizedCompany = useMemo(
    () => resolveCompanyLocale(company, lang),
    [company, lang],
  );

  const infoRows = [
    { id: "name", label: t.name, value: localized.name },
    { id: "position", label: t.position, value: localized.position },
    { id: "department", label: t.department, value: localizedDepartment },
    { id: "email", label: t.email, value: employee.email },
  ];

  const bioText =
    localized.bio || `${localized.position} · ${localizedCompany.name}`;

  const scrollRef = useScrollReveal<HTMLElement>();

  return (
    <NameCardScaler>
    <article
      ref={scrollRef}
      lang={lang === "zh" ? "zh" : lang}
      className="namecard font-body relative mx-auto grid w-[430px] overflow-hidden rounded-[24px] bg-[#252525] text-white shadow-[0_28px_80px_rgba(0,0,0,0.55)]"
    >
      {/* Locked to the template ratio so the artwork cannot stretch or shift */}
      <div
        aria-hidden
        className="pointer-events-none col-start-1 row-start-1 self-start"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={TEMPLATE_BG}
          alt=""
          className="block h-auto w-full"
          decoding="async"
        />
      </div>

      <div className="relative z-10 col-start-1 row-start-1">
      {/* Header */}
      <section className="relative z-10 px-5 pb-8 pt-5 text-center text-white">
        <div className="nc-anim nc-anim-d1 relative mx-auto mb-1 flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoSrc}
            alt={localizedCompany.name}
            className="h-[84px] w-[84px] object-contain"
          />
        </div>

        <div
          className="nc-anim-scale nc-anim-d2 relative mx-auto -mt-1 mb-0 h-[154px] w-[154px] rounded-full p-[3.5px] shadow-[0_8px_18px_rgba(216,156,19,0.28)]"
          style={{
            background:
              "#D89C13",
          }}
        >
          <div
              className="h-full w-full rounded-full p-[3px]"
              style={{
                background: "#e7b24a",
                boxShadow: "0 6px 10px rgba(0,0,0,0.3), 0 12px 25px rgba(216,156,19,0.35), inset 0 2px 3px rgba(255,255,255,0.35)"
              }}
            >
              <div className="h-full w-full overflow-hidden rounded-full bg-[#252525]">
                {photoSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photoSrc}
                    alt={localized.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="font-headline flex h-full w-full items-center justify-center bg-[linear-gradient(145deg,#252525,#D89C13)] text-[36px] font-bold text-[#252525]">
                    {localized.name
                      .split(" ")
                      .slice(0, 2)
                      .map((part) => part[0]?.toUpperCase() ?? "")
                      .join("")}
                  </div>
                )}
              </div>
            </div>
        </div>

        <h1 className="font-headline relative text-center font-bold leading-[1.1] tracking-tight text-white mt-3">
          <span className="block text-[24px]">{t.hello}</span>
          <span className="mt-0.5 block text-[24px]">
            {`${t.intro} ${localized.name}.`}
          </span>
        </h1>
        <div className="nc-anim nc-anim-d4 relative pb-16 pt-5">
          <BioText bio={bioText} />
        </div>
      </section>

      {/* Info text only — pushed down with padding; background stays put */}
      <section className="relative z-10 px-5 pb-29 pt-29">
        <div className="mx-auto mb-0 w-full max-w-[400px] space-y-3.5">
          {infoRows.map((row, index) => (
            <InfoPill
              key={row.id}
              label={row.label}
              value={row.value}
              delayClass={`nc-anim-d${Math.min(index + 4, 8)}`}
            />
          ))}
        </div>
      </section>

      {/* Slogan */}
      <section className="nc-anim nc-anim-d5 relative z-10 px-5 py-10 text-center">
        <SloganText slogan={localizedCompany.slogan} />
      </section>

      {/* Personal contacts */}
      <section className="relative z-10 px-5 pb-8 pt-0">
        <h2 className="nc-anim nc-anim-d5 font-headline mb-5 text-center text-[28px] font-bold uppercase tracking-[0.1em] text-[#D89C13]">
          {t.personalContact}
        </h2>

        <div className="mx-auto w-full max-w-[440px] space-y-3">
          {contacts.length === 0 ? (
            <GlassPill className="justify-center">
              <span className="font-body text-[13px] font-normal text-white/55">
                No personal contacts yet
              </span>
            </GlassPill>
          ) : (
            contacts.map((item, index) => (
              <a
                key={`${item.type}-${item.label}`}
                href={item.href}
                {...(item.type === "phone"
                  ? {}
                  : { target: "_blank", rel: "noreferrer" })}
                className={`nc-anim nc-pill-hover relative flex items-center rounded-full border border-white/40 px-2.5 py-1.5 backdrop-blur-[10px] hover:border-white/55 nc-anim-d${Math.min(index + 5, 8)}`}
                style={{
                  background:
                    "linear-gradient(180deg, rgba(110,110,110,0.45) 0%, rgba(50,50,50,0.58) 100%)",
                  boxShadow:
                    "inset 0 1px 0 rgba(255,255,255,0.3), inset 0 -1px 0 rgba(0,0,0,0.22)",
                }}
              >
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center self-center border border-white/70 bg-transparent ${
                    item.icon === "linkedin" ? "rounded-none" : "rounded-full"
                  }`}
                >
                  <ContactTypeIcon icon={item.icon} />
                </span>
                <span className="font-headline pointer-events-none absolute left-1/2 top-1/2 max-w-[calc(100%-4.75rem)] -translate-x-1/2 -translate-y-1/2 truncate text-center text-[16px] font-normal text-white">
                  {item.label}
                </span>
              </a>
            ))
          )}
        </div>

        <div className="nc-anim nc-anim-d7 text-center">
          <p className="font-headline pt-4 pb-4 text-[28px] font-bold uppercase tracking-[0.1em] text-[#D89C13]">
            {t.language}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {(Object.keys(labels) as Lang[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`font-headline nc-pill-hover min-w-[120px] rounded-full border px-8 py-1.5 text-[16px] font-normal text-white backdrop-blur-[8px] ${
                  lang === code
                    ? "border-white/55"
                    : "border-white/30 hover:border-white/45"
                }`}
                style={{
                  background:
                    lang === code
                      ? "linear-gradient(180deg, rgba(140,140,140,0.5) 0%, rgba(70,70,70,0.6) 100%)"
                      : "linear-gradient(180deg, rgba(110,110,110,0.38) 0%, rgba(50,50,50,0.5) 100%)",
                  boxShadow:
                    "inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1px 0 rgba(0,0,0,0.2)",
                }}
              >
                {t.languages[code]}
              </button>
            ))}
          </div>
        </div>

        <a
          href={addToContactHref}
          className="nc-anim nc-anim-d8 nc-cta-pulse font-headline mt-7 flex w-full items-center justify-center rounded-full px-5 py-1.5 text-[22px] font-bold text-white transition hover:brightness-105"
          style={{
            background:
              "linear-gradient(90deg, #D89C13 0%, #EED89D 42%, #D89C13 100%)",
            color: "#FFFFFF",
          }}
        >
          {t.addToContact}
        </a>
        {showAndroidContactHint ? (
          <p className="font-body mx-auto mt-3 max-w-[360px] text-center text-[13px] leading-snug text-white/70">
            {t.androidContactHint}
          </p>
        ) : null}
      </section>
      </div>
    </article>
    </NameCardScaler>
  );
}
