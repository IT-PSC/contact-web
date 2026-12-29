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
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": true as const,
  };

  if (type === "phone") {
    return (
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#fff"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="mx-auto block"
      >
        <path d="M22 16.9v3a2 2 0 0 1-2.2 2 18 18 0 0 1-7.9-2.8 18 18 0 0 1-5.6-5.6A18 18 0 0 1 3.5 5.6a2 2 0 0 1 2-2.2h3a2 2 0 0 1 2 1.7c.1 1 .3 1.9.6 2.7a2 2 0 0 1-.5 2.1l-1.3 1.3a14 14 0 0 0 5 5l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.6 1.9Z" />
      </svg>
    );
  }
  if (type === "telegram") {
    return (
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#fff"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="mx-auto block"
      >
        <path d="M2 11.1 22 3l-3.7 18-6.8-5-3.3 3.2-1-6.2L2 11.1Z" />
        <path d="m7.2 13 10.5-6-6.2 9" />
      </svg>
    );
  }
  if (type === "facebook") {
    return (
      <svg
        width="9"
        height="15"
        viewBox="0 0 44.6964 74"
        fill="none"
        aria-hidden
        className="mx-auto block overflow-visible"
      >
        <path
          d="M26.645 42.6953V72H13.1834V42.6953H2V30.8129H13.1834V26.4896C13.1834 10.4394 19.8883 2 34.0747 2C38.4238 2 39.5111 2.69896 41.8927 3.26849V15.0215C39.2263 14.5555 38.4756 14.2966 35.7056 14.2966C32.4179 14.2966 30.6575 15.2286 29.0525 17.0666C27.4475 18.9046 26.645 22.0888 26.645 26.645V30.8388H41.8927L37.8025 42.7212H26.645V42.6953Z"
          stroke="#fff"
          strokeWidth="4"
        />
      </svg>
    );
  }
  if (type === "tiktok") {
    return (
      <svg
        width="13"
        height="15"
        viewBox="0 0 65 74"
        fill="none"
        aria-hidden
        className="mx-auto block overflow-visible"
      >
        <path
          d="M46.5893 4.66285L44.9004 2H34.6802V25.9831L34.6454 49.4092C34.6628 49.5833 34.6802 49.7747 34.6802 49.9488C34.6802 55.814 29.9097 60.6002 24.0248 60.6002C18.1399 60.6002 13.3693 55.8314 13.3693 49.9488C13.3693 44.0835 18.1399 39.2974 24.0248 39.2974C25.2435 39.2974 26.4275 39.5236 27.5244 39.9065V28.2108C26.3927 28.0194 25.2261 27.915 24.0248 27.915C11.8894 27.9324 2 37.818 2 49.9662C2 62.1144 11.8894 72 24.0422 72C36.195 72 46.0844 62.1144 46.0844 49.9662V22.1019C50.4893 26.5052 56.1827 30.8041 62.4854 32.179V20.2223C55.643 17.1939 48.8353 8.24814 46.5893 4.66285Z"
          stroke="#fff"
          strokeWidth="4"
        />
      </svg>
    );
  }
  if (type === "linkedin") {
    return (
      <svg
        width="15"
        height="15"
        viewBox="0 0 74 74"
        fill="none"
        aria-hidden
        className="mx-auto block overflow-visible"
      >
        <path
          d="M3.17969 25.0188H17.8066V71.6631H3.17969V25.0188Z"
          stroke="#fff"
          strokeWidth="4"
        />
        <path
          d="M57.3732 24.0077C56.834 23.9403 56.2611 23.9066 55.6881 23.8729C47.4984 23.5358 42.8812 28.389 41.2635 30.4786C40.8254 31.0515 40.6231 31.3885 40.6231 31.3885V25.1536H26.6366V71.7978H40.6231H41.2635C41.2635 67.0457 41.2635 62.3274 41.2635 57.5753C41.2635 55.014 41.2635 52.4526 41.2635 49.8912C41.2635 46.7231 41.0276 43.3529 42.6116 40.4545C43.9597 38.0279 46.3862 36.8146 49.1161 36.8146C57.2047 36.8146 57.3732 44.1281 57.3732 44.8021C57.3732 44.8358 57.3732 44.8695 57.3732 44.8695V72H72.0001V41.5667C72.0001 31.1526 66.7088 25.0188 57.3732 24.0077Z"
          stroke="#fff"
          strokeWidth="4"
        />
        <path
          d="M18.9861 10.493C18.9861 15.1836 15.1836 18.986 10.493 18.986C5.80244 18.986 2 15.1836 2 10.493C2 5.80246 5.80244 2 10.493 2C15.1836 2 18.9861 5.80246 18.9861 10.493Z"
          stroke="#fff"
          strokeWidth="4"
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
    <p className="font-headline relative w-full text-center text-[clamp(20px,5.4vw,28.4px)] font-bold uppercase leading-[1.2] tracking-[0.1em]">
      {lines.map((line, lineIndex) => (
        <span key={`line-${lineIndex}`} className="block">
          {line.map((word, wordIndex) => (
            <span key={`${word}-${wordIndex}`}>
              <span
                className={
                  wordIndex === 0 ? "text-[#d69b13]" : "text-white"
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
    <p className="font-body mx-auto mt-3.5 max-w-[380px] px-2 text-[20px] leading-[1.65] text-white/90">
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span
            className={
              index % 3 === 1
                ? "font-headline font-semibold text-[#d69b13]"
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
      className={`nc-anim grid min-h-[42px] grid-cols-[7.25rem_minmax(0,1fr)] items-center rounded-full border border-white/25 px-2.5 py-2 @min-[360px]:px-3 @min-[410px]:px-4 ${delayClass}`}
      style={{
        background:
          "linear-gradient(90deg, rgba(62,62,62,0.78) 0%, rgba(88,88,88,0.7) 50%, rgba(62,62,62,0.78) 100%)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.2)",
      }}
    >
      <span className="font-headline whitespace-nowrap text-left text-[14px] font-medium uppercase tracking-[0.04em] text-white/90 @min-[410px]:text-[15px]">
        {label}:
      </span>
      <span className="font-headline min-w-0 whitespace-nowrap text-center text-[13px] font-semibold leading-tight text-white @min-[360px]:text-[15px] @min-[410px]:text-[16px]">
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
    { id: "name", label: t.name, value: localized.name },
    { id: "position", label: t.position, value: localized.position },
    { id: "department", label: t.department, value: localizedDepartment },
    { id: "email", label: t.email, value: employee.email },
  ];

  const bioText =
    localized.bio || `${localized.position} · ${company.name}`;

  const scrollRef = useScrollReveal<HTMLElement>();

  return (
    <article
      ref={scrollRef}
      lang={lang === "zh" ? "zh" : lang}
      className="namecard font-body @container relative mx-auto grid w-full max-w-[430px] overflow-hidden rounded-[24px] bg-[#0b0b0b] text-white shadow-[0_28px_80px_rgba(0,0,0,0.55)]"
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
      <section className="relative z-10 px-5 pb-8 pt-8 text-center text-white">
        <div className="nc-anim nc-anim-d1 relative mx-auto mb-1 flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoSrc}
            alt={company.name}
            className="h-[84px] w-[84px] object-contain"
          />
        </div>

        <div
          className="nc-anim-scale nc-anim-d2 relative mx-auto -mt-1 mb-2 h-[154px] w-[154px] rounded-full p-[3.5px] shadow-[0_8px_18px_rgba(168,118,20,0.25)]"
          style={{
            background:
              "#d79c14",
          }}
        >
          <div
              className="h-full w-full rounded-full p-[3px]"
              style={{
                background: "#e7b24a",
                boxShadow: "0 6px 10px rgba(0,0,0,0.3), 0 12px 25px rgba(168,118,20,0.4), inset 0 2px 3px rgba(255,255,255,0.35)"
              }}
            >
              <div className="h-full w-full overflow-hidden rounded-full bg-black">
                {photoSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photoSrc}
                    alt={localized.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="font-headline flex h-full w-full items-center justify-center bg-[linear-gradient(145deg,#2a2a2a,#D4AF37)] text-[36px] font-bold text-black">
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

        <h1 className="font-headline relative text-center font-bold leading-[1.1] tracking-tight text-white">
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
      <section className="relative z-10 px-4 pb-29 pt-29 sm:px-5">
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
        <SloganText slogan={company.slogan} />
      </section>

      {/* Personal contacts */}
      <section className="relative z-10 px-5 pb-8 pt-0">
        <h2 className="nc-anim nc-anim-d5 font-headline mb-5 text-center text-[clamp(20px,5.4vw,28px)] font-bold uppercase tracking-[0.1em] text-white">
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
                className={`nc-anim nc-pill-hover grid grid-cols-[3.5rem_minmax(0,1fr)] items-center rounded-full border border-white/40 px-2.5 py-1.5 backdrop-blur-[10px] hover:border-white/55 @min-[410px]:grid-cols-[5.5rem_minmax(0,1fr)] nc-anim-d${Math.min(index + 5, 8)}`}
                style={{
                  background:
                    "linear-gradient(180deg, rgba(110,110,110,0.45) 0%, rgba(50,50,50,0.58) 100%)",
                  boxShadow:
                    "inset 0 1px 0 rgba(255,255,255,0.3), inset 0 -1px 0 rgba(0,0,0,0.22)",
                }}
              >
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center self-center border border-white/70 bg-transparent ${
                    item.type === "linkedin" ? "rounded-none" : "rounded-full"
                  }`}
                >
                  <ContactIcon type={item.type} />
                </span>
                <span className="font-headline min-w-0 truncate text-center text-[13px] font-normal text-white @min-[360px]:text-[15px] @min-[410px]:text-[16px]">
                  {item.label}
                </span>
              </a>
            ))
          )}
        </div>

        <div className="nc-anim nc-anim-d7 text-center">
          <p className="font-headline pt-4 pb-4 text-[clamp(20px,5.4vw,28px)] font-bold uppercase tracking-[0.1em] text-white">
            {t.language}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {(Object.keys(labels) as Lang[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`font-headline nc-pill-hover min-w-[120px] rounded-full border px-8 py-1.5 text-[13px] font-normal text-white backdrop-blur-[8px] @min-[360px]:text-[15px] @min-[410px]:text-[16px] ${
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
          className="nc-anim nc-anim-d8 nc-cta-pulse font-headline mt-7 flex w-full items-center justify-center rounded-full px-5 py-1.5 text-[22px] font-bold text-white transition hover:brightness-105"
          style={{
            background:
              "linear-gradient(90deg, #d69b13 0%,rgb(235, 205, 122) 40%, #D4AF37 55%, #d69b13 100%)",
          }}
        >
          {t.addToContact}
        </a>
      </section>
      </div>
    </article>
  );
}
