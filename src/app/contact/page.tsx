import Link from "next/link";
import ContactForm from "@/components/forms/ContactForm";
import { prisma } from "@/lib/prisma";
import { Suspense } from "react";

type SearchParams = Promise<{ service?: string | string[]; artwork?: string | string[] }>;

export default function ContactPage({ searchParams }: { searchParams: SearchParams }) {
  return <div className="flex-1">
    <section className="bg-gallery-charcoal px-6 py-20 text-gallery-cream sm:px-10"><div className="mx-auto max-w-7xl"><p className="text-xs uppercase tracking-[0.25em] text-gallery-gold">Get in touch</p><h1 className="mt-3 font-display text-6xl">Let’s start a conversation.</h1><p className="mt-5 max-w-xl leading-7 text-gallery-cream/65">Tell us a little about your space, idea, or the work that caught your eye.</p></div></section>
    <Suspense fallback={<ContactFallback />}><ContactContent searchParams={searchParams} /></Suspense>
  </div>;
}

function ContactFallback() {
  return <section aria-label="Loading contact form" className="mx-auto grid max-w-7xl gap-12 px-6 py-16 sm:px-10 md:grid-cols-[0.8fr_1.2fr]"><aside><h2 className="font-display text-3xl">The studio</h2><p className="mt-4 max-w-sm text-sm leading-7 text-gallery-ink">Every good project starts with a conversation. Share what you have in mind, and we’ll take it from there.</p></aside><div className="h-96 animate-pulse bg-gallery-stone" /></section>;
}

async function ContactContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const serviceSlug = typeof params.service === "string" ? params.service : undefined;
  const artworkId = typeof params.artwork === "string" ? params.artwork : undefined;
  const [service, artwork] = await Promise.all([
    serviceSlug ? prisma.service.findUnique({ where: { slug: serviceSlug }, select: { title: true, slug: true } }) : null,
    artworkId ? prisma.artwork.findUnique({ where: { id: artworkId }, select: { title: true, id: true } }) : null,
  ]);
  const context = service ? `Service: ${service.title}` : artwork ? `Artwork: ${artwork.title}` : null;
  return <section className="mx-auto grid max-w-7xl gap-12 px-6 py-16 sm:px-10 md:grid-cols-[0.8fr_1.2fr]"><aside><h2 className="font-display text-3xl">The studio</h2><p className="mt-4 max-w-sm text-sm leading-7 text-gallery-ink">Every good project starts with a conversation. Share what you have in mind, and we’ll take it from there.</p>{context && <p className="mt-8 inline-flex border border-gallery-stone bg-white px-4 py-2 text-xs text-gallery-ink">Enquiring about: {context}</p>}<Link href="/services" className="mt-8 block text-sm underline decoration-gallery-gold underline-offset-4">Explore studio services →</Link></aside><ContactForm serviceSlug={service?.slug} artworkId={artwork?.id} /></section>;
}
