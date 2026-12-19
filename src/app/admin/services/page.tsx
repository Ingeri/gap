import { prisma } from "@/lib/prisma";
export default async function AdminServicesPage(){const services=await prisma.service.findMany({orderBy:{sortOrder:"asc"}});return <section><h1 className="font-display text-4xl">Services</h1><div className="mt-8 space-y-3">{services.map(s=> <article key={s.id} className="bg-white p-4">{s.title}</article>)}</div></section>}
