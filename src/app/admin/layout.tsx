import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export const instant = false;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect("/account");
  const links = [["Command Center","/admin"],["Users","/admin/users"],["Artworks","/admin/artworks"],["Exhibitions","/admin/exhibitions"],["Bids","/admin/bids"],["Services","/admin/services"],["Inquiries","/admin/inquiries"],["Activity","/admin/activity"]];
  return <div className="min-h-screen bg-gallery-cream lg:flex"><aside className="bg-gallery-charcoal p-5 text-gallery-cream lg:w-64"><Link href="/admin" className="font-display text-2xl">Admin <span className="text-gallery-gold">Center</span></Link><nav className="mt-8 flex flex-col gap-1">{links.map(([label,href])=><Link key={href} href={href} className="px-3 py-2 text-sm text-gallery-cream/75 hover:bg-white/10">{label}</Link>)}</nav></aside><main className="min-w-0 flex-1 p-6 sm:p-10">{children}</main></div>;
}
