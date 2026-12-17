interface BrandLogoProps {
  size?: number;
  variant?: "blue" | "violet" | "indigo";
  className?: string;
}

const gradients: Record<NonNullable<BrandLogoProps["variant"]>, [string, string, string]> = {
  blue: ["#2563EB", "#4F46E5", "#93C5FD"],
  violet: ["#7C3AED", "#6D28D9", "#DDD6FE"],
  indigo: ["#4F46E5", "#4338CA", "#C7D2FE"],
};

export default function BrandLogo({
  size = 36,
  variant = "blue",
  className = "",
}: BrandLogoProps) {
  const [from, to, dot] = gradients[variant];
  const gradId = `sw-logo-${variant}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`shrink-0 ${className}`}
      aria-label="SmartWarehouse Logo"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="6"
          y1="4"
          x2="58"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${gradId})`} />
      <path
        d="M14 27.5L32 14L50 27.5"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 25L44 31.5V44.5L32 51L20 44.5V31.5L32 25Z"
        fill="#FFFFFF"
        fillOpacity="0.18"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 31.8L32 38L43.5 31.8M32 38V50.5"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="14" r="2.8" fill={dot} />
    </svg>
  );
}
