"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuthModal } from "@/components/auth/AuthModalContext";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/exhibition", label: "Exhibition" },
  { href: "/contact", label: "Contact" },
];

type SessionUser = { name?: string; email?: string; role?: "ADMIN" | "ARTIST" | "USER" };

function dashboardFor(role?: SessionUser["role"]) {
  if (role === "ADMIN") return "/admin";
  if (role === "ARTIST") return "/artist";
  return "/account";
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const { openLogin, openRegister } = useAuthModal();
  const router = useRouter();

  async function loadUser() {
    try {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      if (!response.ok) {
        setUser(null);
        return;
      }
      const data = await response.json();
      setUser(data.user ?? null);
    } catch {
      setUser(null);
    }
  }

  useEffect(() => {
    loadUser();
    const refresh = () => loadUser();
    window.addEventListener("auth-change", refresh);
    return () => window.removeEventListener("auth-change", refresh);
  }, []);

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setUserMenuOpen(false);
    setMenuOpen(false);
    router.refresh();
    router.replace("/");
  }

  const displayName = user?.name || user?.email || "Account";
  const dashboard = dashboardFor(user?.role);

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
          {user ? (
            <div className="relative">
              <button type="button" onClick={() => setUserMenuOpen((open) => !open)} aria-expanded={userMenuOpen} className="flex items-center gap-2 border-l border-gallery-stone pl-5 text-sm text-gallery-charcoal">
                <span className="flex size-8 items-center justify-center rounded-full bg-gallery-charcoal text-xs text-gallery-cream">{displayName.slice(0, 1).toUpperCase()}</span>
                <span className="max-w-28 truncate">{displayName}</span>
                <ChevronDown size={14} />
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 mt-3 w-44 border border-gallery-stone bg-gallery-cream p-2 shadow-lg">
                  <Link href={dashboard} onClick={() => setUserMenuOpen(false)} className="block px-3 py-2 text-sm hover:bg-gallery-stone">Dashboard</Link>
                  <button type="button" onClick={signOut} className="w-full px-3 py-2 text-left text-sm text-gallery-ink hover:bg-gallery-stone">Sign Out</button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3 border-l border-gallery-stone pl-5">
              <button type="button" onClick={() => openLogin()} className="text-sm text-gallery-charcoal hover:text-gallery-gold">Sign In</button>
              <button type="button" onClick={() => openRegister()} className="border border-gallery-charcoal px-3 py-2 text-xs text-gallery-charcoal hover:bg-gallery-charcoal hover:text-gallery-cream">Join</button>
            </div>
          )}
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
                <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="border-b border-gallery-stone/70 py-3 text-sm text-gallery-charcoal">
                  {link.label}
                </Link>
              ))}
              {user ? (
                <div className="flex items-center justify-between py-3">
                  <Link href={dashboard} onClick={() => setMenuOpen(false)} className="text-sm text-gallery-charcoal">Dashboard</Link>
                  <button type="button" onClick={signOut} className="text-sm text-gallery-ink">Sign Out</button>
                </div>
              ) : (
                <div className="flex gap-4 py-3">
                  <button type="button" onClick={() => { setMenuOpen(false); openLogin(); }} className="text-sm text-gallery-charcoal">Sign In</button>
                  <button type="button" onClick={() => { setMenuOpen(false); openRegister(); }} className="text-sm text-gallery-gold">Join</button>
                </div>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
