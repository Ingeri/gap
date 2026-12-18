import {prisma} from "@/lib/prisma";

export const instant = false;

export default async function Page(){const rows=await prisma.artwork.findMany({orderBy:{createdAt:"desc"}});return <><h1 className="font-display text-5xl">Artworks</h1><p className="mt-3 text-sm text-gallery-ink">Artwork records · {rows.length}</p><div className="mt-7 overflow-x-auto bg-white"><table className="w-full text-left text-sm"><thead><tr className="border-b border-gallery-stone text-gallery-ink"><th className="p-4">Title</th><th className="p-4">Category</th><th className="p-4">Status</th><th className="p-4">Featured</th></tr></thead><tbody>{rows.map(x=><tr key={x.id} className="border-b border-gallery-stone"><td className="p-4">{x.title}</td><td className="p-4">{x.category}</td><td className="p-4">{x.status}</td><td className="p-4">{x.featured?"Yes":"—"}</td></tr>)}</tbody></table></div></>}
