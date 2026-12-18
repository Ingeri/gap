"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

export type GalleryArtwork = {
  id: string; title: string; slug: string; description: string | null; category: string;
  medium: string; dimensions: string | null; year: number | null; price: string | null;
  status: "PUBLISHED" | "SOLD"; featured: boolean; mediaUrl: string; exhibitionSlug?: string | null;
};

function ArtworkImage({ artwork, sizes, className }: { artwork: GalleryArtwork; sizes: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className={`flex items-center justify-center bg-gradient-to-br from-gallery-stone to-[#d9cfbd] p-8 text-center ${className ?? ""}`}><span className="font-display text-4xl text-gallery-ink">{artwork.title}</span></div>;
  return <Image src={artwork.mediaUrl} alt={artwork.title} fill sizes={sizes} className={className} onError={() => setFailed(true)} />;
}

export default function ArtworkLightbox({ artworks, activeId, onClose, onSelect }: { artworks: GalleryArtwork[]; activeId: string | null; onClose: () => void; onSelect: (id: string) => void }) {
  const artwork = artworks.find((item) => item.id === activeId);
  const index = artwork ? artworks.findIndex((item) => item.id === artwork.id) : -1;

  useEffect(() => {
    if (!artwork) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft" && artworks.length) onSelect(artworks[(index - 1 + artworks.length) % artworks.length].id);
      if (event.key === "ArrowRight" && artworks.length) onSelect(artworks[(index + 1) % artworks.length].id);
    }
    window.addEventListener("keydown", handleKey);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", handleKey); };
  }, [artwork, artworks, index, onClose, onSelect]);

  return <AnimatePresence>
    {artwork && <motion.div key="lightbox" className="fixed inset-0 z-50 flex items-center justify-center bg-[#10100f]/95 p-4 text-gallery-cream sm:p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.div role="dialog" aria-modal="true" aria-label={artwork.title} className="relative grid max-h-[92vh] w-full max-w-7xl overflow-auto bg-gallery-charcoal lg:grid-cols-[1.35fr_0.65fr]" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.25 }}>
        <div className="relative min-h-[45vh] bg-black sm:min-h-[65vh]"><ArtworkImage artwork={artwork} sizes="(max-width: 1024px) 100vw, 65vw" className="object-contain" /></div>
        <div className="flex flex-col p-7 sm:p-10"><button type="button" aria-label="Close artwork details" onClick={onClose} className="self-end text-sm text-gallery-cream/60 hover:text-gallery-gold">Close ×</button><p className="mt-7 text-xs uppercase tracking-[0.22em] text-gallery-gold">{artwork.category}</p><h2 className="mt-3 font-display text-4xl sm:text-5xl">{artwork.title}</h2><p className="mt-4 text-sm text-gallery-cream/70">{[artwork.year, artwork.medium, artwork.dimensions].filter(Boolean).join(" · ")}</p>{artwork.description && <p className="mt-8 leading-7 text-gallery-cream/75">{artwork.description}</p>}{artwork.price && <p className="mt-6 font-display text-2xl">${artwork.price}</p>}<p className="mt-6 text-xs uppercase tracking-widest text-gallery-gold">{artwork.status === "SOLD" ? "Sold" : "Available"}</p><div className="mt-auto flex flex-wrap gap-5 pt-10"><Link href={`/contact?artwork=${artwork.id}`} onClick={onClose} className="bg-gallery-gold px-5 py-3 text-sm text-gallery-charcoal">Inquire About This Piece</Link>{artwork.exhibitionSlug && <Link href="/exhibition" onClick={onClose} className="self-center text-sm underline decoration-gallery-gold underline-offset-4">View Exhibition</Link>}</div>
          <div className="mt-8 flex justify-between border-t border-white/10 pt-5"><button type="button" onClick={() => onSelect(artworks[(index - 1 + artworks.length) % artworks.length].id)} className="text-sm text-gallery-cream/70 hover:text-gallery-gold">← Previous</button><span className="text-xs text-gallery-cream/40">{index + 1} / {artworks.length}</span><button type="button" onClick={() => onSelect(artworks[(index + 1) % artworks.length].id)} className="text-sm text-gallery-cream/70 hover:text-gallery-gold">Next →</button></div>
        </div>
      </motion.div>
    </motion.div>}
  </AnimatePresence>;
}

export { ArtworkImage };
