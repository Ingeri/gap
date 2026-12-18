import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Reveal from "@/components/motion/Reveal";
import BrushRule from "@/components/motion/BrushRule";
import BidPanel from "@/components/exhibition/BidPanel";

export const instant = false;

function dateLabel(start: Date, end: Date | null) {
  const format = (date: Date) => new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(date);
  return end ? `${format(start)} — ${format(end)}` : `From ${format(start)}`;
}

export default async function ExhibitionPage() {
  const [current, archive] = await Promise.all([
    prisma.exhibition.findFirst({ where: { isCurrent: true }, include: { artworks: { orderBy: { sortOrder: "asc" }, include: { artwork: true } } } }),
    prisma.exhibition.findMany({ where: { isCurrent: false }, orderBy: { startDate: "desc" } }),
  ]);

  if (!current) return <div className="flex-1"><section className="bg-gallery-charcoal px-6 py-28 text-gallery-cream sm:px-10"><div className="mx-auto max-w-4xl"><p className="text-xs uppercase tracking-[0.25em] text-gallery-gold">Exhibitions</p><h1 className="mt-5 font-display text-6xl sm:text-7xl">A new chapter is taking shape.</h1><p className="mt-7 max-w-2xl text-lg leading-8 text-gallery-cream/65">There is no exhibition on view at this moment. Visit the collection or get in touch with the studio to learn more.</p><div className="mt-9 flex gap-6"><Link href="/gallery" className="bg-gallery-gold px-5 py-3 text-sm text-gallery-charcoal">Explore the gallery</Link><Link href="/contact" className="self-center border-b border-gallery-gold pb-1 text-sm">Contact the studio</Link></div></div></section>{archive.length > 0 && <Archive archive={archive} />}</div>;

  return <div className="flex-1">
    <header className="relative isolate overflow-hidden bg-gallery-charcoal text-gallery-cream"><div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_72%_35%,rgba(201,162,74,0.18),transparent_45%)]"/><div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 sm:px-10 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:py-28"><Reveal><p className="text-xs uppercase tracking-[0.28em] text-gallery-gold">Current exhibition · {dateLabel(current.startDate, current.endDate)}</p><h1 className="mt-5 font-display text-6xl sm:text-8xl">{current.title}</h1>{current.subtitle && <p className="mt-4 font-display text-2xl text-gallery-cream/75">{current.subtitle}</p>}{current.venue && <p className="mt-6 text-sm text-gallery-cream/55">{current.venue}</p>}<BrushRule className="mt-8 w-20"/><p className="mt-7 max-w-xl text-base leading-8 text-gallery-cream/70">{current.description}</p></Reveal><div className="relative aspect-[4/3] bg-gallery-stone">{current.coverUrl ? <Image src={current.coverUrl} alt={current.title} fill priority sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover"/> : <div className="flex h-full items-center justify-center p-8 text-center font-display text-4xl text-gallery-ink">{current.title}</div>}</div></div></header>
    <main className="mx-auto max-w-7xl px-6 py-20 sm:px-10"><div className="mb-14 max-w-2xl"><p className="text-xs uppercase tracking-[0.25em] text-gallery-gold">A curated walkthrough</p><h2 className="mt-3 font-display text-5xl">Works in conversation</h2><p className="mt-4 leading-7 text-gallery-ink">Move through the collection at your own pace. Each work offers a different study in material, light, and form.</p></div>
      {current.artworks.length ? <div className="space-y-24">{current.artworks.map(({ artwork, sortOrder }, index) => <Reveal key={artwork.id}><article className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-16 ${index % 2 ? "" : ""}`}><Link href={`/contact?artwork=${artwork.id}`} className={`relative block aspect-[4/3] overflow-hidden bg-gallery-stone ${index % 2 ? "lg:order-2" : ""}`}>{artwork.mediaUrl.startsWith("/") ? <Image src={artwork.mediaUrl} alt={artwork.title} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover transition-transform duration-700 hover:scale-[1.02]"/> : <span className="flex h-full items-center justify-center font-display text-4xl text-gallery-ink">{artwork.title}</span>}</Link><div><p className="text-xs uppercase tracking-[0.22em] text-gallery-gold">Chapter {String(sortOrder + 1).padStart(2, "0")} · {artwork.category}</p><h3 className="mt-4 font-display text-4xl sm:text-5xl">{artwork.title}</h3><BrushRule className="mt-6 w-14"/><p className="mt-5 text-sm text-gallery-ink">{[artwork.year, artwork.medium, artwork.dimensions].filter(Boolean).join(" · ")}</p>{artwork.description && <p className="mt-5 max-w-lg leading-7 text-gallery-ink">{artwork.description}</p>}<div className="mt-7 flex gap-5"><Link href={`/contact?artwork=${artwork.id}`} className="border-b border-gallery-gold pb-1 text-sm">Inquire about this work →</Link><Link href="/gallery" className="self-center text-sm text-gallery-ink">View collection</Link></div><BidPanel exhibitionId={current.id} artworkId={artwork.id}/></div></article></Reveal>)}</div> : <p className="border border-gallery-stone p-8 text-gallery-ink">Works for this exhibition will be announced soon.</p>}
    </main>{archive.length > 0 && <Archive archive={archive} />}
  </div>;
}

function Archive({ archive }: { archive: { id: string; title: string; subtitle: string | null; venue: string | null; startDate: Date; endDate: Date | null; slug: string }[] }) {
  return <section className="bg-gallery-stone px-6 py-20 sm:px-10"><div className="mx-auto max-w-7xl"><Reveal><p className="text-xs uppercase tracking-[0.25em] text-gallery-gold">From the archive</p><h2 className="mt-3 font-display text-5xl">Past exhibitions</h2></Reveal><div className="mt-10 divide-y divide-gallery-cream">{archive.map((item) => <article key={item.id} className="flex flex-wrap items-baseline justify-between gap-3 py-6"><div><h3 className="font-display text-2xl">{item.title}</h3>{item.subtitle && <p className="mt-1 text-sm text-gallery-ink">{item.subtitle}</p>}</div><p className="text-xs text-gallery-ink">{dateLabel(item.startDate, item.endDate)}{item.venue ? ` · ${item.venue}` : ""}</p></article>)}</div></div></section>;
}
