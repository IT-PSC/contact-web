type Props = {
  icon: string;
};

export function ContactTypeIcon({ icon }: Props) {
  const common = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": true as const,
  };

  if (icon === "phone") {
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
  if (icon === "telegram") {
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
  if (icon === "facebook") {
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
  if (icon === "tiktok") {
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
  if (icon === "linkedin") {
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

  const stroke = {
    stroke: "#fff",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (icon === "whatsapp") {
    return (
      <svg {...common} className="mx-auto block">
        <path
          d="M12 4.2a7.3 7.3 0 00-6.3 11l-.8 3 3.1-.8A7.3 7.3 0 1012 4.2z"
          {...stroke}
        />
        <path
          d="M9.2 9.4c.2-.5.4-.5.7-.5h.5c.2 0 .4.1.5.4l.6 1.4c.1.2 0 .4-.1.6l-.4.4c-.1.1-.1.3 0 .5.4.7 1.1 1.4 1.9 1.8.2.1.4.1.5 0l.5-.5c.2-.2.4-.2.6-.1l1.4.6c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7-.5.3-1.2.5-2 .3-1.7-.4-3.3-1.7-4.2-3.3-.6-1.1-.7-2.1-.5-2.8z"
          {...stroke}
        />
      </svg>
    );
  }
  if (icon === "instagram") {
    return (
      <svg {...common} className="mx-auto block">
        <rect x="4" y="4" width="16" height="16" rx="4.5" {...stroke} />
        <circle cx="12" cy="12" r="3.4" {...stroke} />
        <circle cx="16.6" cy="7.4" r="0.8" fill="#fff" />
      </svg>
    );
  }
  if (icon === "website") {
    return (
      <svg {...common} className="mx-auto block">
        <circle cx="12" cy="12" r="8" {...stroke} />
        <path
          d="M4 12h16M12 4c2.4 2.4 3.6 5.1 3.6 8S14.4 17.6 12 20M12 4C9.6 6.4 8.4 9.1 8.4 12S9.6 17.6 12 20"
          {...stroke}
        />
      </svg>
    );
  }
  if (icon === "line") {
    return (
      <svg {...common} className="mx-auto block">
        <path
          d="M5 11.2C5 7.8 8.1 5 12 5s7 2.8 7 6.2-3.1 6.2-7 6.2c-.7 0-1.4-.1-2-.3L6.5 19l.7-2.6C5.8 15.3 5 13.3 5 11.2z"
          {...stroke}
        />
        <path d="M9 10.2v3.2M11.2 10.2v3.2h1.8M15.2 10.2v3.2" {...stroke} />
      </svg>
    );
  }
  if (icon === "wechat") {
    return (
      <svg {...common} className="mx-auto block">
        <path
          d="M9.2 16.6c-2.8 0-5-1.9-5-4.3S6.4 8 9.2 8s5 1.9 5 4.3-2.2 4.3-5 4.3z"
          {...stroke}
        />
        <path
          d="M14.6 10.2c2.4.4 4.2 2.1 4.2 4.2 0 1.4-.7 2.6-1.9 3.4l.4 1.7-1.9-1c-.5.1-1 .2-1.5.2"
          {...stroke}
        />
        <circle cx="7.6" cy="12.1" r="0.6" fill="#fff" />
        <circle cx="10.7" cy="12.1" r="0.6" fill="#fff" />
      </svg>
    );
  }
  if (icon === "youtube") {
    return (
      <svg {...common} className="mx-auto block">
        <rect x="3.5" y="7" width="17" height="10" rx="3" {...stroke} />
        <path d="M11 10.2v3.6l3.2-1.8L11 10.2z" fill="#fff" />
      </svg>
    );
  }
  if (icon === "x") {
    return (
      <svg {...common} className="mx-auto block">
        <path d="M6 6l12 12M18 6L6 18" {...stroke} />
      </svg>
    );
  }
  if (icon === "messenger") {
    return (
      <svg {...common} className="mx-auto block">
        <path
          d="M12 4.5a7.5 7.5 0 00-6.4 11.4L5 19.5l3.8-1A7.5 7.5 0 1012 4.5z"
          {...stroke}
        />
        <path d="M8.2 13.2l2.3-2.4 1.8 1.8 2.5-2.4" {...stroke} />
      </svg>
    );
  }
  if (icon === "snapchat") {
    return (
      <svg {...common} className="mx-auto block">
        <path
          d="M12 4.5c2.4 0 4.2 1.9 4.2 4.4v1.3c.8.3 1.6.4 2.3.2.2.6-.3 1.2-1.1 1.6.5.8 1.4 1.3 2.3 1.4-.3.8-1.5 1.3-2.6 1.5.2.6.2 1.2-.2 1.6-1 .3-2 .1-2.8-.4-.6.8-1.4 1.3-2.1 1.3s-1.5-.5-2.1-1.3c-.8.5-1.8.7-2.8.4-.4-.4-.4-1-.2-1.6-1.1-.2-2.3-.7-2.6-1.5.9-.1 1.8-.6 2.3-1.4-.8-.4-1.3-1-1.1-1.6.7.2 1.5.1 2.3-.2V8.9C7.8 6.4 9.6 4.5 12 4.5z"
          {...stroke}
        />
      </svg>
    );
  }
  return (
    <svg {...common} className="mx-auto block">
      <path
        d="M7 9.5A4.5 4.5 0 0111.5 5H14a4 4 0 010 8h-2M17 14.5A4.5 4.5 0 0112.5 19H10a4 4 0 010-8h2"
        {...stroke}
      />
    </svg>
  );
}
