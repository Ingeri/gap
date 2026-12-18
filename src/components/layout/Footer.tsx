import Link from "next/link";

const links = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/exhibition", label: "Exhibition" },
  { href: "/contact", label: "Contact" },
];

export default function Footer() {
  return (
    <footer className="border-t border-gallery-stone bg-gallery-cream">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Link href="/" className="font-display text-xl font-semibold text-gallery-charcoal">
          Golden Art <span className="text-gallery-gold">Painting</span>
        </Link>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-gallery-ink transition-colors hover:text-gallery-gold">
              {link.label}
            </Link>
          ))}
          <Link href="/dashboard" className="text-gallery-ink/70 transition-colors hover:text-gallery-gold">
            Admin
          </Link>
        </nav>
        <p className="text-xs text-gallery-ink">© Golden Art Painting</p>
      </div>
    </footer>
  );
}
