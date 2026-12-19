import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AccountInquiriesPage() {
  const user = await getSession();
  const inquiries = user ? await prisma.inquiry.findMany({ where: { email: user.email }, orderBy: { createdAt: "desc" } }) : [];
  return <section><h1 className="font-display text-4xl">My inquiries</h1><div className="mt-8 space-y-3">{inquiries.map(item => <article key={item.id} className="bg-white p-5"><p>{item.message}</p><p className="mt-2 text-xs uppercase text-gallery-gold">{item.status}</p></article>)}</div></section>;
}
