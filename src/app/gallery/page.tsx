import { prisma } from "@/lib/prisma";
import GalleryClient from "@/components/gallery/GalleryClient";
import type { GalleryArtwork } from "@/components/gallery/ArtworkLightbox";

export const instant = false;

export default async function GalleryPage() {
  const records = await prisma.artwork.findMany({ where: { status: { in: ["PUBLISHED", "SOLD"] } }, orderBy: [{ featured: "desc" }, { year: "desc" }, { createdAt: "desc" }], include: { exhibitions: { include: { exhibition: { select: { slug: true } } } } } });
  const artworks: GalleryArtwork[] = records.map((artwork) => ({
    id: artwork.id, title: artwork.title, slug: artwork.slug, description: artwork.description,
    category: artwork.category, medium: artwork.medium, dimensions: artwork.dimensions, year: artwork.year,
    price: artwork.price?.toString() ?? null, status: artwork.status as "PUBLISHED" | "SOLD",
    featured: artwork.featured, mediaUrl: artwork.mediaUrl,
    exhibitionSlug: artwork.exhibitions[0]?.exhibition.slug ?? null,
  }));
  const categories = [...new Set(artworks.map((artwork) => artwork.category))].sort();
  const mediums = [...new Set(artworks.map((artwork) => artwork.medium))].sort();
  const years = [...new Set(artworks.flatMap((artwork) => artwork.year === null ? [] : [artwork.year]))].sort((a, b) => b - a);

  return <div className="flex-1"><header className="bg-gallery-charcoal px-6 py-20 text-gallery-cream sm:px-10"><div className="mx-auto max-w-7xl"><p className="text-xs uppercase tracking-[0.25em] text-gallery-gold">The collection</p><h1 className="mt-3 font-display text-6xl sm:text-7xl">Gallery</h1><p className="mt-5 max-w-2xl leading-7 text-gallery-cream/65">Original works shaped by color, material, and the quiet character of a space.</p></div></header><main className="mx-auto w-full max-w-7xl px-6 py-14 sm:px-10"><GalleryClient artworks={artworks} categories={categories} mediums={mediums} years={years} /></main></div>;
}
