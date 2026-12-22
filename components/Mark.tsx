// The Order Inbox mark: a paper plane, drawn in one colour that follows the text around it.
export function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg
      className="mark"
      viewBox="27 30 196 196"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M 210.84 47.87 A 8 8 0 0 0 202.65 34.53 L 36.85 93.32 A 8 8 0 0 0 36.26 108.16 L 107.1 139.81 A 8 8 0 0 0 115.88 138.3 Z M 217.15 87.47 A 8 8 0 0 0 203.83 79.07 L 133.16 156.53 A 8 8 0 0 0 131.48 164.45 L 149.15 217.45 A 8 8 0 0 0 164.15 217.93 Z"
      />
    </svg>
  );
}
