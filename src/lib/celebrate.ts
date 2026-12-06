type CelebrationIntensity = "light" | "medium" | "big";

export async function celebrate(intensity: CelebrationIntensity = "medium") {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const confetti = (await import("canvas-confetti")).default;
  const particles = intensity === "light" ? 28 : intensity === "big" ? 110 : 62;
  await confetti({
    particleCount: particles,
    spread: intensity === "big" ? 88 : 64,
    startVelocity: intensity === "big" ? 38 : 28,
    origin: { y: 0.72 },
    colors: ["#3156c8", "#27885f", "#f3c84b", "#e9674d", "#c8b8f4"],
    disableForReducedMotion: true,
  });
}
