interface ArrowProps {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg";
  direction?: "right" | "left" | "up" | "down";
  color?: string;
}

const CHEVRON_SIZE_CLASSES = {
  xs: "h-3 w-3",
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
} as const;

export default function Arrow({
  className = "",
  size = "md",
  direction = "right",
  color = "",
}: ArrowProps) {
  const dirClass =
    direction === "up"
      ? "arrow-up"
      : direction === "down"
      ? "arrow-down"
      : direction === "left"
      ? "arrow-left"
      : "";

  const svgSizeClass = CHEVRON_SIZE_CLASSES[size];

  return (
    <span
      className={`arrow-container ${dirClass} ${color} ${className}`.trim()}
      aria-hidden="true"
    >
      <svg
        className={`${svgSizeClass} shrink-0`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        aria-hidden="true"
      >
        <path strokeLinecap="square" strokeLinejoin="miter" d="M9 6l6 6-6 6" />
      </svg>
    </span>
  );
}
