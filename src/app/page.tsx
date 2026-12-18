import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Reveal from "@/components/motion/Reveal";
import StaggerGroup from "@/components/motion/StaggerGroup";
import StaggerItem from "@/components/motion/StaggerItem";
import BrushRule from "@/components/motion/BrushRule";
import { Suspense } from "react";

export default function Home() {
  return <div>
    <section className="relative isolate flex min-h-[78vh] items-center overflow-hidden bg-gallery-charcoal px-6 py-24 text-gallery-cream sm:px-10">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_72%_38%,rgba(201,162,74,0.2),transparent_42%),linear-gradient(115deg,#141414_35%,#29251e)]" />
      <div className="mx-auto w-full max-w-7xl"><Reveal>
        <p className="mb-6 text-xs uppercase tracking-[0.32em] text-gallery-gold">Art, made personal</p>
        <h1 className="max-w-4xl font-display text-6xl leading-[0.98] sm:text-8xl">Golden Art<br /><span className="text-gallery-gold">Painting</span></h1>
        <p className="mt-8 max-w-xl text-base leading-8 text-gallery-cream/70 sm:text-lg">Thoughtful painting, crafted surfaces, and original works that bring character into the spaces we share.</p>
        <div className="mt-10 flex flex-wrap gap-4"><Link href="/gallery" className="bg-gallery-gold px-6 py-3 text-sm font-medium text-gallery-charcoal">Explore Gallery</Link><Link href="/exhibition" className="border border-gallery-cream/40 px-6 py-3 text-sm text-gallery-cream">Current Exhibition</Link></div>
      </Reveal><a href="#featured" className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.24em] text-gallery-cream/55">Scroll to discover ↓</a></div>
    </section>
    <Suspense fallback={<HomeSectionsFallback />}><HomeSections /></Suspense>
  </div>;
}

function HomeSectionsFallback() {
  return <div aria-label="Loading studio highlights" className="mx-auto w-full max-w-7xl space-y-8 px-6 py-24 sm:px-10"><div className="h-8 w-64 animate-pulse bg-gallery-stone"/><div className="h-56 animate-pulse bg-gallery-stone"/></div>;
}

async function HomeSections() {
  const [artworks, services, exhibition] = await Promise.all([
    prisma.artwork.findMany({ where: { featured: true, status: "PUBLISHED" }, take: 4, orderBy: { createdAt: "desc" } }),
    prisma.service.findMany({ take: 4, orderBy: { sortOrder: "asc" } }),
    prisma.exhibition.findFirst({ where: { isCurrent: true }, orderBy: { startDate: "desc" } }),
  ]);

  return <>
    <section id="featured" className="mx-auto w-full max-w-7xl px-6 py-24 sm:px-10"><Reveal><p className="text-xs uppercase tracking-[0.25em] text-gallery-gold">Selected works</p><h2 className="mt-3 font-display text-5xl">Made to be lived with</h2><BrushRule className="mt-7 w-20" /></Reveal>
      {artworks.length ? <StaggerGroup className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{artworks.map((artwork) => <StaggerItem key={artwork.id}><Link href="/gallery" className="group block"><div className="relative aspect-[4/5] overflow-hidden bg-gallery-stone">{artwork.mediaUrl.startsWith("/") ? <Image src={artwork.mediaUrl} alt={artwork.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" /> : <div className="flex h-full items-center justify-center p-8 text-center font-display text-3xl text-gallery-ink">{artwork.title}</div>}</div><h3 className="mt-4 font-display text-2xl">{artwork.title}</h3><p className="mt-1 text-sm text-gallery-ink">{artwork.medium}</p></Link></StaggerItem>)}</StaggerGroup> : <p className="mt-8 text-gallery-ink">Selected works will be shown here soon.</p>}
    </section>
    <section className="bg-gallery-stone px-6 py-20 sm:px-10">{exhibition ? <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2"><Reveal><p className="text-xs uppercase tracking-[0.25em] text-gallery-gold">On view now</p><h2 className="mt-4 font-display text-5xl">{exhibition.title}</h2>{exhibition.subtitle && <p className="mt-3 text-lg text-gallery-ink">{exhibition.subtitle}</p>}<p className="mt-5 max-w-xl leading-7 text-gallery-ink">{exhibition.description}</p><Link href="/exhibition" className="mt-8 inline-block border-b border-gallery-gold pb-2 text-sm">Discover the exhibition →</Link></Reveal><div className="relative aspect-[4/3] bg-gallery-cream">{exhibition.coverUrl?.startsWith("/") ? <Image src={exhibition.coverUrl} alt={exhibition.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /> : <div className="flex h-full items-center justify-center font-display text-4xl text-gallery-ink">{exhibition.title}</div>}</div></div> : <p className="mx-auto max-w-7xl text-gallery-ink">A new exhibition is taking shape. Please check back soon.</p>}</section>
    <section className="mx-auto w-full max-w-7xl px-6 py-24 sm:px-10"><div className="flex flex-wrap items-end justify-between gap-6"><Reveal><p className="text-xs uppercase tracking-[0.25em] text-gallery-gold">Studio services</p><h2 className="mt-3 font-display text-5xl">Care in every layer</h2></Reveal><Link href="/services" className="text-sm underline decoration-gallery-gold underline-offset-4">All services →</Link></div><StaggerGroup className="mt-10 grid gap-px bg-gallery-stone sm:grid-cols-2 lg:grid-cols-4">{services.map((service) => <StaggerItem key={service.id}><Link href={`/contact?service=${service.slug}`} className="block h-full bg-gallery-cream p-7"><span className="text-xs text-gallery-gold">0{service.sortOrder + 1}</span><h3 className="mt-5 font-display text-2xl">{service.title}</h3><p className="mt-3 text-sm leading-6 text-gallery-ink">{service.summary}</p></Link></StaggerItem>)}</StaggerGroup>{!services.length && <p className="mt-6 text-gallery-ink">Our studio services will be listed here soon.</p>}</section>
    <section className="bg-gallery-charcoal px-6 py-24 text-gallery-cream sm:px-10"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 md:flex-row md:items-end"><Reveal><p className="text-xs uppercase tracking-[0.25em] text-gallery-gold">The studio philosophy</p><h2 className="mt-4 max-w-2xl font-display text-5xl">Good work begins with listening.</h2><p className="mt-5 max-w-xl leading-7 text-gallery-cream/65">We bring patience, material knowledge, and a painter’s eye to every project, from a single wall to an original piece.</p></Reveal><Link href="/contact" className="shrink-0 bg-gallery-gold px-6 py-3 text-sm text-gallery-charcoal">Start a conversation</Link></div></section>
  </>;
}
