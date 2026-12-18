"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/exhibition", label: "Exhibition" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative z-40 border-b border-gallery-stone bg-gallery-cream">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-gallery-charcoal" onClick={() => setMenuOpen(false)}>
          Golden Art <span className="text-gallery-gold">Painting</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-gallery-ink transition-colors hover:text-gallery-gold">
              {link.label}
            </Link>
          ))}
          <Link href="/dashboard" className="ml-1 border-l border-gallery-stone pl-5 text-xs text-gallery-ink/75 transition-colors hover:text-gallery-gold">
            Admin
          </Link>
        </nav>

        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex size-10 items-center justify-center text-gallery-charcoal lg:hidden"
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="absolute inset-x-0 top-full overflow-hidden border-b border-gallery-stone bg-gallery-cream shadow-lg lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col px-5 py-3 sm:px-8">
              {links.map((link) => (
                <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="border-b border-gallery-stone/70 py-3 text-sm text-gallery-charcoal last:border-0">
                  {link.label}
                </Link>
              ))}
              <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="py-3 text-xs text-gallery-ink">
                Admin
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
