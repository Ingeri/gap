import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export default async function ArtistBidsPage(){const user=await getSession();const bids=user?await prisma.bid.findMany({where:{artwork:{artistId:user.id}},include:{artwork:true,bidder:{select:{name:true}}},orderBy:{createdAt:"desc"}}):[];return <section><h1 className="font-display text-4xl">Artwork bids</h1><div className="mt-8 space-y-3">{bids.map(b=><article key={b.id} className="bg-white p-4">{b.artwork.title} — {b.amount.toString()} — {b.status} — {b.bidder.name}</article>)}</div></section>}
