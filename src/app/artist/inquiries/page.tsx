import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export default async function ArtistInquiriesPage(){const user=await getSession();const inquiries=user?await prisma.inquiry.findMany({where:{artwork:{artistId:user.id}},include:{artwork:true},orderBy:{createdAt:"desc"}}):[];return <section><h1 className="font-display text-4xl">Artwork inquiries</h1><div className="mt-8 space-y-3">{inquiries.map(i=><article key={i.id} className="bg-white p-4"><b>{i.artwork?.title}</b><p className="mt-2">{i.message}</p></article>)}</div></section>}
