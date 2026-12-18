"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import type { GalleryArtwork } from "@/components/gallery/ArtworkLightbox";
import ArtworkLightbox, { ArtworkImage } from "@/components/gallery/ArtworkLightbox";

export default function GalleryClient({ artworks, categories, mediums, years }: { artworks: GalleryArtwork[]; categories: string[]; mediums: string[]; years: number[] }) {
  const [category, setCategory] = useState("All");
  const [medium, setMedium] = useState("All");
  const [year, setYear] = useState("All");
  const [status, setStatus] = useState("All");
  const [activeId, setActiveId] = useState<string | null>(null);
  const filtered = useMemo(() => artworks.filter((artwork) => (category === "All" || artwork.category === category) && (medium === "All" || artwork.medium === medium) && (year === "All" || String(artwork.year) === year) && (status === "All" || artwork.status === status)), [artworks, category, medium, year, status]);
  const reset = () => { setCategory("All"); setMedium("All"); setYear("All"); setStatus("All"); };
  const selectClass = "border border-gallery-stone bg-gallery-cream px-3 py-2 text-sm text-gallery-charcoal outline-none focus:border-gallery-gold";

  return <>
    <div className="flex flex-wrap items-center gap-3" aria-label="Gallery filters">
      <div className="flex flex-wrap gap-2">{["All", ...categories].map((item) => <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item} className={`px-4 py-2 text-sm transition ${category === item ? "bg-gallery-charcoal text-gallery-cream" : "border border-gallery-stone text-gallery-ink hover:border-gallery-gold"}`}>{item}</button>)}</div>
      <label className="sr-only" htmlFor="gallery-medium">Filter by medium</label><select id="gallery-medium" className={selectClass} value={medium} onChange={(event) => setMedium(event.target.value)}><option value="All">All mediums</option>{mediums.map((item) => <option key={item}>{item}</option>)}</select>
      <label className="sr-only" htmlFor="gallery-year">Filter by year</label><select id="gallery-year" className={selectClass} value={year} onChange={(event) => setYear(event.target.value)}><option value="All">All years</option>{years.map((item) => <option key={item}>{item}</option>)}</select>
      <label className="sr-only" htmlFor="gallery-status">Filter by availability</label><select id="gallery-status" className={selectClass} value={status} onChange={(event) => setStatus(event.target.value)}><option value="All">All availability</option><option value="PUBLISHED">Available</option><option value="SOLD">Sold</option></select>
    </div>
    <p className="mt-6 text-xs text-gallery-ink">{filtered.length} {filtered.length === 1 ? "work" : "works"}</p>
    {filtered.length ? <motion.div layout className="mt-5 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"> <AnimatePresence mode="popLayout">{filtered.map((artwork) => <motion.button layout key={artwork.id} type="button" onClick={() => setActiveId(artwork.id)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} className="group block text-left"><div className="relative aspect-[4/5] overflow-hidden bg-gallery-stone"><ArtworkImage artwork={artwork} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.035]"/><span className="absolute left-3 top-3 bg-gallery-cream/95 px-3 py-1 text-[10px] uppercase tracking-widest text-gallery-charcoal">{artwork.status === "SOLD" ? "Sold" : "Available"}</span></div><div className="mt-4 flex items-baseline justify-between gap-3"><h2 className="font-display text-2xl">{artwork.title}</h2>{artwork.year && <span className="text-xs text-gallery-ink">{artwork.year}</span>}</div><p className="mt-1 text-sm text-gallery-ink">{artwork.medium}{artwork.dimensions ? ` · ${artwork.dimensions}` : ""}</p></motion.button>)}</AnimatePresence></motion.div> : <div className="mt-12 border border-gallery-stone px-6 py-16 text-center"><p className="font-display text-3xl">No works match these filters.</p><button type="button" onClick={reset} className="mt-5 border-b border-gallery-gold pb-1 text-sm">Reset Filters</button></div>}
    <ArtworkLightbox artworks={artworks} activeId={activeId} onClose={() => setActiveId(null)} onSelect={setActiveId} />
  </>;
}
