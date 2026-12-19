import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function AccountPage() {
  const user = await getSession();
  if (!user) return null;
  const [activeBids, winningBids, saved, inquiries, notifications] = await Promise.all([
    prisma.bid.count({ where: { bidderId: user.id, status: { in: ["ACTIVE", "WINNING"] } } }),
    prisma.bid.count({ where: { bidderId: user.id, status: "WINNING" } }),
    prisma.savedArtwork.count({ where: { userId: user.id } }),
    prisma.inquiry.count({ where: { email: user.email, status: { not: "ARCHIVED" } } }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);
  const cards = [["Active bids", activeBids], ["Winning bids", winningBids], ["Saved pieces", saved], ["Open inquiries", inquiries], ["Unread notifications", notifications]];
  return <section><h1 className="font-display text-4xl">Welcome, {user.name}</h1><div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{cards.map(([label,value]) => <div key={String(label)} className="border border-gallery-stone bg-white p-5"><p className="text-sm text-gallery-ink">{label}</p><p className="mt-2 text-3xl">{String(value)}</p></div>)}</div></section>;
}
