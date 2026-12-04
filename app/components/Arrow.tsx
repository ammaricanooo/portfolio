interface ArrowProps {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg";
  direction?: "right" | "left" | "up" | "down";
  color?: string;
}

const ARROW_HEAD_SPEC = {
  xs: { width: 6, height: 9, path: "M1 1 L5 4.5 L1 8", strokeWidth: 1 },
  sm: { width: 8, height: 12, path: "M1.5 1.5 L6 6 L1.5 10.5", strokeWidth: 2 },
  md: { width: 10, height: 14, path: "M2 2 L7 7 L2 12", strokeWidth: 2 },
  lg: { width: 12, height: 18, path: "M2 2 L9 9 L2 16", strokeWidth: 2 },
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

  const sizeClass =
    size === "xs"
      ? "arrow-xs"
      : size === "sm"
      ? "arrow-sm"
      : size === "lg"
      ? "arrow-lg"
      : "arrow-md";

  const head = ARROW_HEAD_SPEC[size];

  return (
    <div className={`arrow-container ${sizeClass} ${dirClass} ${color} ${className}`.trim()}>
      <div className="arrow-line" />
      <svg
        className="arrow-point"
        width={head.width}
        height={head.height}
        viewBox={`0 0 ${head.width} ${head.height}`}
        fill="none"
        aria-hidden="true"
      >
        <path
          d={head.path}
          stroke="currentColor"
          strokeWidth={head.strokeWidth}
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
    </div>
  );
}

