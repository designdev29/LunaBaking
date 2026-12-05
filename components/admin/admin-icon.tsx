/**
 * Admin icon set, ported 1:1 from design-reference/Icon.dc.html.
 * `duo` fills the main shape with blush (#FFD9DD), as on the dashboard cards.
 */

export type AdminIconName =
  | "dashboard"
  | "home"
  | "about"
  | "courses"
  | "cakes"
  | "gallery"
  | "testimonials"
  | "blog"
  | "faq"
  | "contact"
  | "external"
  | "eye"
  | "logout"
  | "alert"
  | "menu"
  | "close"
  | "upload"
  | "edit"
  | "trash"
  | "plus"
  | "check"
  | "up"
  | "down";

type AdminIconProps = {
  name: AdminIconName;
  size?: number;
  color?: string;
  duo?: boolean;
  className?: string;
};

export function AdminIcon({
  name,
  size = 18,
  color = "currentColor",
  duo = false,
  className,
}: AdminIconProps) {
  const fill = duo ? "#FFD9DD" : "none";

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke={color}
      strokeWidth={size > 28 ? 1.5 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`flex-none ${className ?? ""}`}
    >
      {renderPaths(name, fill)}
    </svg>
  );
}

function renderPaths(name: AdminIconName, fill: string) {
  switch (name) {
    case "dashboard":
      return (
        <>
          <rect x="3" y="3" width="7.5" height="9" rx="2" fill={fill} />
          <rect x="13.5" y="3" width="7.5" height="5.5" rx="2" />
          <rect x="13.5" y="11.5" width="7.5" height="9.5" rx="2" fill={fill} />
          <rect x="3" y="15" width="7.5" height="6" rx="2" />
        </>
      );
    case "home":
      return (
        <path
          d="M3.5 10.5 12 4l8.5 6.5V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"
          fill={fill}
        />
      );
    case "about":
      return (
        <>
          <circle cx="12" cy="8" r="4" fill={fill} />
          <path d="M4 21c1.4-4 4.4-6 8-6s6.6 2 8 6" />
        </>
      );
    case "courses":
      return (
        <>
          <path d="M2.5 9 12 4.5 21.5 9 12 13.5z" fill={fill} />
          <path d="M6.5 11v5c0 1.6 2.5 3.2 5.5 3.2s5.5-1.6 5.5-3.2v-5" />
          <path d="M21.5 9v5" />
        </>
      );
    case "cakes":
      return (
        <>
          <path d="M4 13.5h16V20H4z" fill={fill} />
          <path d="M6.5 9h11v4.5h-11z" fill={fill} />
          <path d="M12 9V6.5" />
          <path d="M12 3.2c.9 1 .9 1.9 0 2.6-.9-.7-.9-1.6 0-2.6z" />
          <path d="M4 16.5c1.3 0 1.3-1 2.7-1s1.3 1 2.6 1 1.4-1 2.7-1 1.3 1 2.7 1 1.3-1 2.6-1 1.4 1 2.7 1" />
        </>
      );
    case "gallery":
      return (
        <>
          <rect x="3" y="4.5" width="18" height="15" rx="2.5" fill={fill} />
          <circle cx="9" cy="10" r="1.8" />
          <path d="m21 16-5-5-8.5 8.5" />
        </>
      );
    case "testimonials":
      return (
        <>
          <path d="M4 5.5h16v10.5H10l-6 4.5z" fill={fill} />
          <path d="M8.5 9.5h7M8.5 12.5h4.5" />
        </>
      );
    case "blog":
      return (
        <>
          <path
            d="M6 3h9l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"
            fill={fill}
          />
          <path d="M15 3v4h4M8.5 12h7M8.5 16h7" />
        </>
      );
    case "contact":
      return (
        <path
          d="M5.5 4h3.5l1.8 4.5-2.3 1.4a10.5 10.5 0 0 0 5.6 5.6l1.4-2.3 4.5 1.8v3.5a1.6 1.6 0 0 1-1.6 1.6A16.5 16.5 0 0 1 3.9 5.6 1.6 1.6 0 0 1 5.5 4z"
          fill={fill}
        />
      );
    case "external":
      return (
        <>
          <path d="M14 4h6v6M20 4l-9 9" />
          <path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" />
        </>
      );
    case "logout":
      return (
        <path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10M15 8l4 4-4 4M19 12H9" />
      );
    case "alert":
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.5v5.5M12 16.5v.01" />
        </>
      );
    /* From the Header.dc.html mobile menu button. */
    case "menu":
      return <path d="M4 7h16M4 12h11M4 17h16" />;
    case "close":
      return <path d="M6 6l12 12M18 6 6 18" />;
    case "upload":
      return (
        <>
          <path d="M12 15V4M7.5 8.5 12 4l4.5 4.5" />
          <path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" />
        </>
      );
    case "faq":
      return (
        <>
          <circle cx="12" cy="12" r="8.5" fill={fill} />
          <path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4" />
          <path d="M12 16.6v.1" />
        </>
      );
    case "eye":
      return (
        <>
          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
          <circle cx="12" cy="12" r="3" />
        </>
      );
    case "edit":
      return (
        <>
          <path d="M4 20h4L19 9l-4-4L4 16z" />
          <path d="m13.5 6.5 4 4" />
        </>
      );
    case "trash":
      return <path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" />;
    case "plus":
      return <path d="M12 5v14M5 12h14" />;
    case "check":
      return <path d="m5 12.5 4.5 4.5L19 7.5" />;
    case "up":
      return <path d="m6 15 6-6 6 6" />;
    case "down":
      return <path d="m6 9 6 6 6-6" />;
  }
}
