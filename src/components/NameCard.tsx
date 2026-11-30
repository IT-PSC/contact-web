"use client";

import {
  useEffect,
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
  resolveDepartmentName,
  resolveEmployeeLocale,
} from "@/lib/locale-content";
import type { CompanySettings, Employee } from "@/lib/types";

/** Reveal child animations when scrolled into view */
function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const targets = root.querySelectorAll<HTMLElement>(
      ".nc-anim, .nc-anim-scale, .nc-cta-pulse",
    );

    if (targets.length === 0) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      targets.forEach((el) => el.classList.add("nc-in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("nc-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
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
    languages: { km: "高棉语", en: "英语", zh: "中文" },
  },
};

type Props = {
  employee: Employee;
  company: CompanySettings;
  departmentName: string;
  departmentLocaleNames?: Record<string, string>;
};

function ContactIcon({ type }: { type: string }) {
  const common = {
    width: 12,
    height: 12,
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": true as const,
  };

  if (type === "phone") {
    return (
      <svg {...common}>
        <path
          d="M6.5 4.5h3l1.2 3-1.8 1.8a12 12 0 005.8 5.8l1.8-1.8 3 1.2v3A2 2 0 0117.5 20 13.5 13.5 0 014 6.5a2 2 0 012.5-2z"
          stroke="#fff"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (type === "telegram") {
    return (
      <svg {...common}>
        <path
          d="M21 4L3 11.5l6 2.2L17 8l-6.8 7.4 6.3 3.3L21 4z"
          stroke="#fff"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (type === "facebook") {
    return (
      <svg {...common}>
        <path
          d="M14 9h2.5V6H14a4 4 0 00-4 4v2H8v3h2v7h3v-7h2.2L16 12h-3v-1a1 1 0 011-1z"
          fill="#fff"
        />
      </svg>
    );
  }
  if (type === "tiktok") {
    return (
      <svg {...common}>
        <path
          d="M14 4v9.2a3.3 3.3 0 11-2.4-3.2V7.2A5.7 5.7 0 0014 8V4h3.2A5.4 5.4 0 0120 7.5V10a8.2 8.2 0 01-6-2.4V18a5.5 5.5 0 11-5.5-5.5h.8V15h-.8a2.8 2.8 0 100 5.6A2.8 2.8 0 0014 17.8V4z"
          fill="#fff"
        />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path
        d="M7 9.5A4.5 4.5 0 0111.5 5H14a4 4 0 010 8h-2M17 14.5A4.5 4.5 0 0112.5 19H10a4 4 0 010-8h2"
        stroke="#fff"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SloganText({ slogan }: { slogan: string }) {
  const words = slogan.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  // Pair words into lines: "SMART STRATEGY" / "STRONGER TOMORROW"
  const lines: string[][] = [];
  for (let i = 0; i < words.length; i += 2) {
    lines.push(words.slice(i, i + 2));
  }

  return (
    <p className="relative w-full text-left text-[clamp(20px,5.4vw,28.4px)] font-extrabold uppercase leading-[1.2] tracking-[0.1em]">
      {lines.map((line, lineIndex) => (
        <span key={`line-${lineIndex}`} className="block">
          {line.map((word, wordIndex) => (
            <span key={`${word}-${wordIndex}`}>
              <span
                className={
                  wordIndex === 0 ? "text-[#C9A227]" : "text-black"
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
    <p className="mx-auto mt-3.5 max-w-[360px] px-2 text-[16px] leading-[1.75] text-[#2a2a2a]">
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span
            className={
              index % 3 === 1
                ? "font-semibold text-[#C8962E]"
                : "font-medium"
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
      className={`flex items-center rounded-full border border-white/30 px-4 py-2 backdrop-blur-[8px] ${className}`}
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

const TEMPLATE_BG = "/backgrounds/sandai-namecard-template.jpg";

export function NameCard({
  employee,
  company,
  departmentName,
  departmentLocaleNames,
}: Props) {
  const [lang, setLang] = useState<Lang>("en");
  const t = labels[lang];

  const logoSrc = mediaUrl(company.logoUrl) || "/sandai-logo.png";
  const photoSrc = mediaUrl(employee.photoUrl);

  const contacts = useMemo(
    () =>
      resolveEmployeeContacts(employee).map((item) => ({
        type: item.type,
        label: contactDisplayLabel(item),
        href: contactHref(item),
      })),
    [employee],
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

  const infoRows = [
    { label: t.name, value: localized.name },
    { label: t.position, value: localized.position },
    { label: t.department, value: localizedDepartment },
    { label: t.email, value: employee.email },
  ];

  const bioText =
    localized.bio || `${localized.position} · ${company.name}`;

  const scrollRef = useScrollReveal<HTMLElement>();

  return (
    <article
      ref={scrollRef}
      lang={lang === "zh" ? "zh" : lang}
      className="namecard relative mx-auto w-full max-w-[430px] overflow-hidden rounded-[24px] bg-[#f3f3f3] text-white shadow-[0_28px_80px_rgba(0,0,0,0.55)]"
      style={{
        backgroundImage: `url("${TEMPLATE_BG}")`,
        backgroundSize: "100% 100%",
        backgroundPosition: "center top",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={TEMPLATE_BG}
          alt=""
          className="h-full w-full object-fill"
          decoding="async"
        />
      </div>

      {/* Header */}
      <section className="relative z-10 px-5 pb-8 pt-8 text-center text-[#111]">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[40%] h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0.4)_50%,transparent_72%)]"
        />

        <div className="nc-anim nc-anim-d1 relative mx-auto mb-1 flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoSrc}
            alt={company.name}
            className="h-[84px] w-[84px] object-contain"
          />
        </div>

        <div
          className="nc-anim-scale nc-anim-d2 relative mx-auto -mt-1 mb-2 h-[152px] w-[152px] rounded-full p-[7px] shadow-[0_10px_28px_rgba(154,98,0,0.35)]"
          style={{
            background:
              "linear-gradient(145deg, #F4C065 0%, #E7A933 22%, #CD9238 48%, #AD7F27 72%, #9A6200 100%)",
          }}
        >
          <div
            className="h-full w-full rounded-full p-[3px]"
            style={{
              background:
                "linear-gradient(325deg, #E6A834 0%, #9A6200 42%, #CD9238 78%, #F4C065 100%)",
            }}
          >
            <div className="h-full w-full overflow-hidden rounded-full bg-black ring-1 ring-[#9A6200]/45">
              {photoSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoSrc}
                  alt={localized.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(145deg,#2a2a2a,#D4AF37)] text-[36px] font-bold text-black">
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

        <h1 className="nc-anim nc-anim-d3 relative text-center font-extrabold leading-[1.1] tracking-tight text-black">
          <span className="block text-[clamp(20px,5.2vw,24px)]">{t.hello}</span>
          <span className="mt-0.5 block text-[clamp(20px,5.2vw,24px)]">
            {`${t.intro} ${localized.name}.`}
          </span>
        </h1>
        <div className="nc-anim nc-anim-d4 relative pb-8 pt-2">
          <BioText bio={bioText} />
        </div>
      </section>

      {/* Info text only — pushed down with padding; background stays put */}
      <section className="relative z-10 px-8 pb-20 pt-32">
        <div className="mx-auto mb-16 w-full max-w-[400px] space-y-3">
          {infoRows.map((row, index) => (
            <GlassPill
              key={row.label}
              className={`nc-anim gap-3 nc-anim-d${Math.min(index + 4, 8)}`}
            >
              <span className="w-[36%] shrink-0 text-[12px] font-semibold uppercase tracking-[0.12em] text-white">
                {row.label}:
              </span>
              <span className="min-w-0 flex-1 truncate text-center text-[14px] font-bold text-white">
                {row.value}
              </span>
            </GlassPill>
          ))}
        </div>
      </section>

      {/* Slogan */}
      <section className="nc-anim nc-anim-d5 relative z-10 px-5 py-12 text-left">
        <SloganText slogan={company.slogan} />
      </section>

      {/* Personal contacts */}
      <section className="relative z-10 px-5 pb-8 pt-10">
        <h2 className="nc-anim nc-anim-d5 mb-5 text-center text-[clamp(20px,5.4vw,28px)] font-extrabold uppercase tracking-[0.1em] text-white">
          {t.personalContact}
        </h2>

        <div className="mx-auto w-full max-w-[440px] space-y-3">
          {contacts.length === 0 ? (
            <GlassPill className="justify-center">
              <span className="text-[13px] text-white/55">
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
                className={`nc-anim nc-pill-hover relative flex items-center justify-center rounded-full border border-white/40 px-10 py-2.5 backdrop-blur-[10px] hover:border-white/55 nc-anim-d${Math.min(index + 5, 8)}`}
                style={{
                  background:
                    "linear-gradient(180deg, rgba(110,110,110,0.45) 0%, rgba(50,50,50,0.58) 100%)",
                  boxShadow:
                    "inset 0 1px 0 rgba(255,255,255,0.3), inset 0 -1px 0 rgba(0,0,0,0.22)",
                }}
              >
                <span className="absolute left-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-transparent">
                  <ContactIcon type={item.type} />
                </span>
                <span className="truncate text-center text-[14px] font-medium text-white">
                  {item.label}
                </span>
              </a>
            ))
          )}
        </div>

        <div className="nc-anim nc-anim-d7 text-center">
          <p className="pt-4 pb-4 text-[clamp(20px,5.4vw,28px)] font-extrabold uppercase tracking-[0.1em] text-white">
            {t.language}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {(Object.keys(labels) as Lang[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`nc-pill-hover min-w-[120px] rounded-full border px-8 py-1.5 text-[12px] font-semibold text-white backdrop-blur-[8px] ${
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
          href={vcardUrl(employee.slug)}
          className="nc-anim nc-anim-d8 nc-cta-pulse mt-7 flex w-full items-center justify-center rounded-full px-5 py-1.5 text-[22px] font-bold text-white transition hover:brightness-105"
          style={{
            background:
              "linear-gradient(90deg, #C9A227 0%, #E8C65A 38%, #D4AF37 55%, #B8922A 100%)",
          }}
        >
          {t.addToContact}
        </a>
      </section>
    </article>
  );
}
