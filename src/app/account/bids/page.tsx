import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function AccountBidsPage() {
  const user = await getSession();
  const bids = user ? await prisma.bid.findMany({ where: { bidderId: user.id }, include: { artwork: true, exhibition: true }, orderBy: { createdAt: "desc" } }) : [];
  return <section><h1 className="font-display text-4xl">My bids</h1><div className="mt-8 overflow-x-auto"><table className="w-full bg-white text-left text-sm"><thead><tr>{["Artwork","Exhibition","My bid","Status"].map(x => <th key={x} className="p-3">{x}</th>)}</tr></thead><tbody>{bids.map(bid => <tr key={bid.id} className="border-t"><td className="p-3">{bid.artwork.title}</td><td className="p-3">{bid.exhibition.title}</td><td className="p-3">{bid.amount.toString()}</td><td className="p-3">{bid.status}</td></tr>)}</tbody></table></div><Link className="mt-6 inline-block underline" href="/exhibition">Raise a bid</Link></section>;
}
