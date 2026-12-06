export const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: 0.24, ease: "easeOut" as const },
};

export const gentleSpring = { type: "spring" as const, stiffness: 340, damping: 28 };

export const staggerChildren = {
  hidden: {},
  show: { transition: { staggerChildren: 0.045 } },
};

export const riseIn = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] } },
};
