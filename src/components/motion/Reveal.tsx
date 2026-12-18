"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

export default function Reveal({ children, className, delay = 0, clip = false }: { children: ReactNode; className?: string; delay?: number; clip?: boolean }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 18, clipPath: clip ? "inset(0 0 100% 0)" : "inset(0 0 0 0)" }} whileInView={{ opacity: 1, y: 0, clipPath: "inset(0 0 0 0)" }} viewport={{ once: true, amount: "some" }} transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}
