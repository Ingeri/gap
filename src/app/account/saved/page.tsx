import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function SavedPage() {
  const user = await getSession();
  const saved = user ? await prisma.savedArtwork.findMany({ where: { userId: user.id }, include: { artwork: true }, orderBy: { createdAt: "desc" } }) : [];
  return <section><h1 className="font-display text-4xl">Saved pieces</h1><div className="mt-8 grid gap-5 md:grid-cols-3">{saved.map(({ artwork }) => <article key={artwork.id} className="bg-white p-5"><h2 className="font-display text-xl">{artwork.title}</h2><p className="mt-2 text-sm">{artwork.category}</p></article>)}</div></section>;
}
