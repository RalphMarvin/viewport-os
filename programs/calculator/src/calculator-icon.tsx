interface CalculatorIconProps {
  className?: string
  "aria-hidden"?: boolean | "true"
  strokeWidth?: number
}

export function CalculatorIcon({ className, "aria-hidden": hidden = true, strokeWidth = 1.75 }: CalculatorIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
      className={className}
      aria-hidden={hidden}
    >
      <rect x="5" y="2.75" width="14" height="18.5" rx="1.5" />
      <path d="M8 6.25h8v3H8zM8 12.75h1M12 12.75h1M16 12.75h.01M8 16.75h1M12 16.75h1M16 16.75h.01" />
    </svg>
  )
}
