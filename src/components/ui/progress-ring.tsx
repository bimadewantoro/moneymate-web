export function ProgressRing({ value, size = 72, stroke = 7, color = "var(--brand)", label }: { value: number; size?: number; stroke?: number; color?: string; label?: string }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.max(0, Math.min(100, value));
  return (
    <svg aria-label={label ?? `${Math.round(percentage)}%`} className="-rotate-90" height={size} role="img" viewBox={`0 0 ${size} ${size}`} width={size}>
      <circle cx={size / 2} cy={size / 2} fill="none" r={radius} stroke="var(--surface-2)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} fill="none" r={radius} stroke={color} strokeDasharray={circumference} strokeDashoffset={circumference * (1 - percentage / 100)} strokeLinecap="round" strokeWidth={stroke} style={{ transition: "stroke-dashoffset 700ms cubic-bezier(.16,1,.3,1)" }} />
    </svg>
  );
}
