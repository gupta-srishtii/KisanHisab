interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 38, className = '' }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="14" fill="#1B5E20" />
      <circle cx="24" cy="24" r="17" fill="#2E7D32" opacity="0.45" />
      {/* Sun arc */}
      <path
        d="M14 28C14 22.477 18.477 18 24 18C29.523 18 34 22.477 34 28"
        fill="#F59E0B"
      />
      {/* Left leaf */}
      <path
        d="M11 33C11 25.5 16.5 21 23 21C22.5 27.5 17.5 33 11 33Z"
        fill="#A7F3D0"
      />
      {/* Right leaf */}
      <path
        d="M37 33C37 25.5 31.5 21 25 21C25.5 27.5 30.5 33 37 33Z"
        fill="#6EE7B7"
      />
      {/* Ground line */}
      <path
        d="M10 35.5H38"
        stroke="#FDE68A"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
