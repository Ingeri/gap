"use client";

import { motion } from "motion/react";

export default function BrushRule({ className = "" }: { className?: string }) {
  return <motion.div aria-hidden="true" className={`h-px origin-left bg-[#C9A24A] ${className}`} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, amount: "some" }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />;
}
