import type { SVGProps } from "react";

type MascotMood = "happy" | "excited" | "proud" | "worried" | "sleepy" | "sad";

type CatMascotProps = {
  mood?: MascotMood;
  size?: number | string;
  animated?: boolean;
  className?: string;
  label?: string;
} & Omit<SVGProps<SVGSVGElement>, "width" | "height" | "role" | "aria-label">;

const FACE: Record<MascotMood, { mouth: string; eyes: "open" | "sparkle" | "closed" | "worried"; cheeks: boolean }> = {
  happy: { mouth: "M 74 103 Q 80 110 86 103", eyes: "open", cheeks: true },
  excited: { mouth: "M 72 100 Q 80 114 88 100 Q 80 117 72 100", eyes: "sparkle", cheeks: true },
  proud: { mouth: "M 74 104 Q 80 109 86 104", eyes: "sparkle", cheeks: true },
  worried: { mouth: "M 74 109 Q 80 101 86 109", eyes: "worried", cheeks: true },
  sleepy: { mouth: "M 76 105 Q 80 107 84 105", eyes: "closed", cheeks: false },
  sad: { mouth: "M 74 111 Q 80 103 86 111", eyes: "worried", cheeks: true },
};

export function CatMascot({
  mood = "happy",
  size = 120,
  animated = true,
  className = "",
  label,
  ...props
}: CatMascotProps) {
  const face = FACE[mood];
  const decorative = !label;

  return (
    <svg
      aria-hidden={decorative ? true : undefined}
      aria-label={label}
      className={`${animated ? "mochi-float" : ""} ${className}`.trim()}
      height={size}
      role={decorative ? undefined : "img"}
      viewBox="0 0 160 160"
      width={size}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g className={animated ? "mochi-tail" : ""}>
        <path d="M116 116c18 5 26-4 24-15-2-8-10-10-15-5" fill="none" stroke="#253353" strokeLinecap="round" strokeWidth="8" />
      </g>
      <path d="M37 63 39 25c1-8 9-11 15-5l17 18h19l17-18c6-6 14-3 15 5l2 38" fill="#253353" />
      <path d="m47 49 2-20 14 15zm66 0-2-20-14 15z" fill="#76d9b0" />
      <path d="M26 83c0-30 23-49 54-49s54 19 54 49-21 53-54 53-54-23-54-53" fill="#fff1d9" stroke="#253353" strokeWidth="4" />
      <path d="M39 49 41 32l13 13m65 4-2-17-13 13" fill="#253353" />
      {face.cheeks && <g fill="#f5a19a" opacity=".78"><ellipse cx="47" cy="94" rx="10" ry="6" /><ellipse cx="113" cy="94" rx="10" ry="6" /></g>}
      {face.eyes === "open" && <g className={animated ? "mochi-blink" : ""} fill="#253353"><ellipse cx="62" cy="80" rx="4" ry="6" /><ellipse cx="98" cy="80" rx="4" ry="6" /></g>}
      {face.eyes === "sparkle" && <g fill="#253353"><path d="m62 72 2 5 5 2-5 2-2 5-2-5-5-2 5-2zm36 0 2 5 5 2-5 2-2 5-2-5-5-2 5-2z" /><circle cx="62" cy="81" r="1.5" fill="#fff" /><circle cx="98" cy="81" r="1.5" fill="#fff" /></g>}
      {face.eyes === "closed" && <g fill="none" stroke="#253353" strokeLinecap="round" strokeWidth="3"><path d="M56 82q6 6 12 0" /><path d="M92 82q6 6 12 0" /></g>}
      {face.eyes === "worried" && <g fill="none" stroke="#253353" strokeLinecap="round" strokeWidth="3"><path d="m57 77 9 2" /><path d="m94 79 9-2" /><ellipse cx="62" cy="84" rx="3" ry="4" fill="#253353" stroke="none" /><ellipse cx="98" cy="84" rx="3" ry="4" fill="#253353" stroke="none" /></g>}
      <path d="M76 91q4-4 8 0-4 5-8 0" fill="#e96765" />
      <path d={face.mouth} fill="none" stroke="#253353" strokeLinecap="round" strokeWidth="2.5" />
      <g fill="none" stroke="#253353" strokeLinecap="round" strokeWidth="1.8"><path d="m48 101-17 3m17 2-16 7m80-12 17 3m-17 2 16 7" /></g>
      <path d="M68 133q12 10 24 0l-3 15H71z" fill="#75d3ad" stroke="#253353" strokeLinejoin="round" strokeWidth="3" />
      <circle cx="80" cy="140" r="7" fill="#f3c84b" stroke="#253353" strokeWidth="2" />
      <path d="M77 140h6m-3-3v6" stroke="#253353" strokeLinecap="round" strokeWidth="1.5" />
      {mood === "worried" && <path d="M116 58c0 5-3 8-6 8s-6-3-6-8 3-9 6-9 6 4 6 9" fill="#83cfff" stroke="#253353" strokeWidth="2" />}
      {mood === "sleepy" && <g fill="#75829c" fontFamily="sans-serif" fontWeight="700"><text fontSize="12" x="120" y="39">z</text><text fontSize="9" x="132" y="28">z</text></g>}
    </svg>
  );
}
