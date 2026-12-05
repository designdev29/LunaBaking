import type { SVGProps } from "react";

/* Line icons drawn in the design references (stroke rubí, 1.8). */

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 18, children, ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="flex-none"
      {...props}
    >
      {children}
    </svg>
  );
}

export const PinIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </Svg>
);

export const ChatIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z" />
  </Svg>
);

export const CheckCircleIcon = (props: IconProps) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12.5 2.8 2.8L16 10" />
  </Svg>
);

export const CrossCircleIcon = (props: IconProps) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="m9 9 6 6M15 9l-6 6" />
  </Svg>
);

export const PhoneIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
  </Svg>
);

export const MailIcon = (props: IconProps) => (
  <Svg {...props}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m4 7 8 6 8-6" />
  </Svg>
);

export const SearchIcon = (props: IconProps) => (
  <Svg strokeWidth={2} {...props}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-4-4" />
  </Svg>
);

export const MenuIcon = (props: IconProps) => (
  <Svg strokeWidth={2} {...props}>
    <path d="M4 7h16M4 12h11M4 17h16" />
  </Svg>
);

export const CloseIcon = (props: IconProps) => (
  <Svg strokeWidth={2} {...props}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);

/** Four-point sparkle used beside the active nav item. */
export const SparkleIcon = ({ size = 12, ...props }: IconProps) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="#FFBEC5"
    stroke="#7E0F0D"
    strokeWidth={1.2}
    strokeLinejoin="round"
    {...props}
  >
    <path d="M12 2c.8 5 2.2 6.6 7 7.5-4.8.9-6.2 2.5-7 7.5-.8-5-2.2-6.6-7-7.5 4.8-.9 6.2-2.5 7-7.5z" />
  </svg>
);

/** Hand-drawn curly arrow beside script annotations. */
export const CurlyArrow = ({ flip = false, className = "" }: { flip?: boolean; className?: string }) => (
  <svg
    aria-hidden="true"
    width="64"
    height="40"
    viewBox="0 0 64 40"
    fill="none"
    stroke="#7E0F0D"
    strokeWidth="1.6"
    strokeLinecap="round"
    className={className}
    style={flip ? { transform: "scaleX(-1) rotate(180deg)" } : undefined}
  >
    <path d="M4 4c4 18 18 26 30 20 8-4 2-12-4-6s2 18 26 18" />
    <path d="M50 30l6 6-8 2" />
  </svg>
);

/** Crescent moon from the About story section. */
export const MoonIcon = () => (
  <svg aria-hidden="true" width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#7E0F0D" strokeWidth="1.6">
    <path d="M44 8a26 26 0 1 0 12 30A20 20 0 1 1 44 8z" />
  </svg>
);
