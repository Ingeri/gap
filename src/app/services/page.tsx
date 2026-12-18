import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Reveal from "@/components/motion/Reveal";
import { Suspense } from "react";

export default function ServicesPage() {
  return <div className="flex-1">
    <section className="bg-gallery-stone px-6 py-20 sm:px-10"><div className="mx-auto max-w-7xl"><Reveal><p className="text-xs uppercase tracking-[0.25em] text-gallery-gold">What we do</p><h1 className="mt-3 font-display text-6xl">Studio services</h1><p className="mt-5 max-w-2xl leading-7 text-gallery-ink">A thoughtful approach to painting, surface, and the details that make a space yours.</p></Reveal></div></section>
    <Suspense fallback={<ServicesFallback />}><ServiceList /></Suspense>
  </div>;
}

function ServicesFallback() {
  return <section aria-label="Loading services" className="mx-auto max-w-7xl space-y-8 px-6 py-16 sm:px-10"><div className="h-64 animate-pulse bg-gallery-stone"/><div className="h-64 animate-pulse bg-gallery-stone"/></section>;
}

async function ServiceList() {
  const services = await prisma.service.findMany({ orderBy: { sortOrder: "asc" } });
  return <section className="mx-auto max-w-7xl space-y-8 px-6 py-16 sm:px-10">{services.map((service, index) => <Reveal key={service.id}><article className="grid overflow-hidden border border-gallery-stone md:grid-cols-2"><div className={`relative min-h-64 bg-gallery-stone ${index % 2 ? "md:order-2" : ""}`}>{service.imageUrl ? <Image src={service.imageUrl} alt={service.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /> : <div className="flex min-h-64 items-center justify-center p-8 text-center"><span className="font-display text-4xl text-gallery-ink">{service.title}</span></div>}</div><div className="p-8 sm:p-12"><p className="text-xs uppercase tracking-widest text-gallery-gold">Service 0{index + 1}</p><h2 className="mt-4 font-display text-4xl">{service.title}</h2><p className="mt-4 text-gallery-ink">{service.summary}</p>{service.details && <p className="mt-4 text-sm leading-7 text-gallery-ink">{service.details}</p>}<ul className="mt-6 space-y-2">{service.features.map((feature) => <li key={feature} className="text-sm text-gallery-ink"><span className="mr-2 text-gallery-gold">—</span>{feature}</li>)}</ul><Link href={`/contact?service=${service.slug}`} className="mt-8 inline-block border-b border-gallery-gold pb-2 text-sm">Discuss this service →</Link></div></article></Reveal>)}{!services.length && <p className="text-gallery-ink">Service details are coming soon. <Link className="underline" href="/contact">Contact the studio</Link> to discuss your project.</p>}</section>;
}
