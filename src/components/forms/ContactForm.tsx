"use client";

import { useState, type FormEvent } from "react";

type Values = { name: string; email: string; phone: string; message: string; website: string };
type FieldErrors = Partial<Record<keyof Values | "artworkId", string[]>>;

export default function ContactForm({ serviceSlug, artworkId }: { serviceSlug?: string; artworkId?: string }) {
  const [values, setValues] = useState<Values>({ name: "", email: "", phone: "", message: "", website: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function update(field: keyof Values, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, serviceSlug, artworkId }),
      });
      const result = await response.json();
      if (!response.ok) {
        setErrors(result.fieldErrors ?? {});
        if (!result.fieldErrors) setErrors({ message: [result.error ?? "Unable to send your message."] });
      } else setSuccess(true);
    } catch {
      setErrors({ message: ["Unable to send your message. Please try again."] });
    } finally { setLoading(false); }
  }

  if (success) return <div role="status" className="border border-gallery-stone bg-white p-8"><p className="text-xs uppercase tracking-[0.2em] text-gallery-gold">Message received</p><h2 className="mt-3 font-display text-3xl">Thank you for reaching out.</h2><p className="mt-3 text-sm leading-6 text-gallery-ink">Your note is with the studio. We’ll be in touch soon.</p></div>;

  const fieldClass = "mt-2 w-full border border-gallery-stone bg-white px-4 py-3 text-sm outline-none transition focus:border-gallery-gold";
  return <form onSubmit={submit} noValidate className="space-y-5">
    <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true"><label htmlFor="website">Website</label><input id="website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(event) => update("website", event.target.value)} /></div>
    <div><label htmlFor="name" className="text-sm">Name</label><input id="name" name="name" autoComplete="name" className={fieldClass} value={values.name} onChange={(event) => update("name", event.target.value)} aria-invalid={!!errors.name} />{errors.name && <p className="mt-1 text-xs text-red-700">{errors.name[0]}</p>}</div>
    <div className="grid gap-5 sm:grid-cols-2"><div><label htmlFor="email" className="text-sm">Email</label><input id="email" name="email" type="email" autoComplete="email" className={fieldClass} value={values.email} onChange={(event) => update("email", event.target.value)} aria-invalid={!!errors.email} />{errors.email && <p className="mt-1 text-xs text-red-700">{errors.email[0]}</p>}</div><div><label htmlFor="phone" className="text-sm">Phone <span className="text-gallery-ink">(optional)</span></label><input id="phone" name="phone" type="tel" autoComplete="tel" className={fieldClass} value={values.phone} onChange={(event) => update("phone", event.target.value)} /></div></div>
    <div><label htmlFor="message" className="text-sm">How can we help?</label><textarea id="message" name="message" rows={6} maxLength={2000} className={fieldClass} value={values.message} onChange={(event) => update("message", event.target.value)} aria-invalid={!!errors.message} />{errors.message && <p className="mt-1 text-xs text-red-700">{errors.message[0]}</p>}</div>
    <button disabled={loading} className="bg-gallery-charcoal px-7 py-3 text-sm text-gallery-cream transition hover:bg-gallery-gold hover:text-gallery-charcoal disabled:opacity-60">{loading ? "Sending…" : "Send inquiry"}</button>
  </form>;
}
