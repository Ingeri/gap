"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

export default function StaggerGroup({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div className={className} initial="hidden" whileInView="show" viewport={{ once: true, amount: "some" }} variants={{ hidden: {}, show: { transition: { staggerChildren: 0.11 } } }}>{children}</motion.div>;
}
