import { prisma } from "@/lib/prisma";

export default async function AdminPage() {
  const [users, artworks, bids, inquiries, activity] = await Promise.all([
    prisma.user.groupBy({ by:["role"], _count:{_all:true} }),
    prisma.artwork.count(),
    prisma.bid.count(),
    prisma.inquiry.count({ where:{ status:"NEW" } }),
    prisma.activityLog.findMany({ take:8, orderBy:{ createdAt:"desc" } }),
  ]);
  const cards = [["Users", users.reduce((n,r)=>n+r._count._all,0)],["Artworks",artworks],["Bids",bids],["Pending inquiries",inquiries]];
  return <section><h1 className="font-display text-4xl">Command Center</h1><div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label,value])=><div key={String(label)} className="bg-white p-5"><p className="text-sm text-gallery-ink">{label}</p><p className="mt-2 text-3xl">{String(value)}</p></div>)}</div><h2 className="mt-10 font-display text-2xl">Recent activity</h2><div className="mt-4 space-y-2">{activity.map(item=> <article key={item.id} className="bg-white p-4"><b>{item.action}</b> — {item.summary}<span className="float-right text-xs text-gallery-ink">{item.createdAt.toLocaleString()}</span></article>)}</div></section>;
}
