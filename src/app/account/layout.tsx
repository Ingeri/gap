import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect("/login?next=/account");
  const active = await prisma.user.findUnique({ where: { id: user.id }, select: { isActive: true } });
  if (!active?.isActive) redirect("/login");

  const links = [["Overview", "/account"], ["Bids", "/account/bids"], ["Saved", "/account/saved"], ["Inquiries", "/account/inquiries"], ["Settings", "/account/settings"]];
  return <div className="min-h-screen bg-gallery-cream lg:flex">
    <aside className="bg-gallery-charcoal p-5 text-gallery-cream lg:w-64">
      <Link href="/account" className="font-display text-2xl">My <span className="text-gallery-gold">Account</span></Link>
      <nav className="mt-8 flex flex-col gap-1">{links.map(([label, href]) => <Link key={href} href={href} className="px-3 py-2 text-sm text-gallery-cream/75 hover:bg-white/10">{label}</Link>)}</nav>
      <form action="/api/auth/logout" method="post" className="mt-8"><button className="text-sm text-gallery-gold">Sign out</button></form>
    </aside>
    <main className="min-w-0 flex-1 p-6 sm:p-10">{children}</main>
  </div>;
}
