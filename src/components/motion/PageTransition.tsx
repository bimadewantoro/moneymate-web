"use client";

import { motion, type HTMLMotionProps } from "motion/react";

export function PageTransition({
  children,
  className,
  ...props
}: HTMLMotionProps<"main">) {
  return (
    <motion.main
      className={className}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
      {...props}
    >
      {children}
    </motion.main>
  );
}
