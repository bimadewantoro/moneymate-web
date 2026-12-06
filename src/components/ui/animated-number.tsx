"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect } from "react";
import { formatCurrency } from "@/lib/format";

export function AnimatedNumber({ value, currency = "IDR", className = "" }: { value: number; currency?: string; className?: string }) {
  const number = useMotionValue(value);
  const spring = useSpring(number, { stiffness: 90, damping: 24, mass: 0.8 });
  const formatted = useTransform(spring, (latest) => formatCurrency(Math.round(latest), currency));
  useEffect(() => number.set(value), [number, value]);
  return <motion.span className={className}>{formatted}</motion.span>;
}
