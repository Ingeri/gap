"use client";

import { AnimatePresence, motion } from "motion/react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { useAuthModal } from "./AuthModalContext";

type FieldErrors = Record<string, string[] | undefined>;

function roleDestination(role?: string) {
  if (role === "ADMIN") return "/admin";
  if (role === "ARTIST") return "/artist";
  return "/account";
}

export default function AuthModal() {
  const { isOpen, mode, nextPath, openLogin, openRegister, close } = useAuthModal();
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setError("");
    setFieldErrors({});

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => !element.hasAttribute("hidden"));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    const timer = window.setTimeout(() => {
      dialogRef.current?.querySelector<HTMLElement>("input, button")?.focus();
    }, 50);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(timer);
    };
  }, [isOpen, close]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setFieldErrors({});
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(`/api/auth/login${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ""}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Unable to sign in.");
        return;
      }
      window.dispatchEvent(new Event("auth-change"));
      close();
      router.refresh();
      router.replace(nextPath || data.redirectTo || roleDestination(data.user?.role));
    } catch {
      setError("Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setFieldErrors({});
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.get("name"), email: form.get("email"), password: form.get("password") }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.error?.fieldErrors) setFieldErrors(data.error.fieldErrors);
        setError(typeof data.error === "string" ? data.error : "Please check the highlighted fields.");
        return;
      }
      const loginResponse = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      if (!loginResponse.ok) {
        setError("Account created. Please sign in.");
        openLogin(nextPath);
        return;
      }
      window.dispatchEvent(new Event("auth-change"));
      close();
      router.refresh();
      router.replace(nextPath || "/account");
    } catch {
      setError("Unable to create account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-gallery-charcoal/75 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto bg-gallery-cream shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-gallery-stone px-6 py-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-gallery-gold">Golden Art Painting</p>
                <h2 id="auth-modal-title" className="mt-1 font-display text-3xl text-gallery-charcoal">
                  {mode === "login" ? "Welcome back" : "Create an account"}
                </h2>
              </div>
              <button type="button" onClick={close} aria-label="Close" className="p-1 text-gallery-ink hover:text-gallery-charcoal">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 border-b border-gallery-stone">
              <button type="button" onClick={() => openLogin(nextPath)} className={`py-3 text-sm ${mode === "login" ? "border-b-2 border-gallery-gold text-gallery-charcoal" : "text-gallery-ink"}`}>Sign In</button>
              <button type="button" onClick={() => openRegister(nextPath)} className={`py-3 text-sm ${mode === "register" ? "border-b-2 border-gallery-gold text-gallery-charcoal" : "text-gallery-ink"}`}>Create Account</button>
            </div>

            {mode === "login" ? (
              <form onSubmit={signIn} className="space-y-5 p-6">
                <label className="block text-sm text-gallery-charcoal">Email
                  <input name="email" type="email" required autoComplete="email" className="mt-2 w-full border border-gallery-stone bg-white px-4 py-3 outline-none focus:border-gallery-gold" />
                </label>
                <label className="block text-sm text-gallery-charcoal">Password
                  <input name="password" type="password" required autoComplete="current-password" className="mt-2 w-full border border-gallery-stone bg-white px-4 py-3 outline-none focus:border-gallery-gold" />
                </label>
                {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
                <button disabled={busy} className="w-full bg-gallery-charcoal px-5 py-3 text-sm text-gallery-cream disabled:opacity-60">{busy ? "Signing in…" : "Sign In"}</button>
              </form>
            ) : (
              <form onSubmit={register} className="space-y-5 p-6">
                <label className="block text-sm text-gallery-charcoal">Name
                  <input name="name" required minLength={2} autoComplete="name" className="mt-2 w-full border border-gallery-stone bg-white px-4 py-3 outline-none focus:border-gallery-gold" />
                  {fieldErrors.name?.[0] && <span className="mt-1 block text-xs text-red-700">{fieldErrors.name[0]}</span>}
                </label>
                <label className="block text-sm text-gallery-charcoal">Email
                  <input name="email" type="email" required autoComplete="email" className="mt-2 w-full border border-gallery-stone bg-white px-4 py-3 outline-none focus:border-gallery-gold" />
                  {fieldErrors.email?.[0] && <span className="mt-1 block text-xs text-red-700">{fieldErrors.email[0]}</span>}
                </label>
                <label className="block text-sm text-gallery-charcoal">Password
                  <input name="password" type="password" required minLength={10} autoComplete="new-password" className="mt-2 w-full border border-gallery-stone bg-white px-4 py-3 outline-none focus:border-gallery-gold" />
                  {fieldErrors.password?.[0] && <span className="mt-1 block text-xs text-red-700">{fieldErrors.password[0]}</span>}
                </label>
                {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
                <button disabled={busy} className="w-full bg-gallery-charcoal px-5 py-3 text-sm text-gallery-cream disabled:opacity-60">{busy ? "Creating…" : "Create Account"}</button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
