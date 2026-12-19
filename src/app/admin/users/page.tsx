import { prisma } from "@/lib/prisma";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({ orderBy:{ createdAt:"desc" } });
  return <section><h1 className="font-display text-4xl">Users</h1><div className="mt-8 overflow-x-auto"><table className="w-full bg-white text-sm"><thead><tr>{["Name","Email","Role","Active"].map(x=> <th key={x} className="p-3 text-left">{x}</th>)}</tr></thead><tbody>{users.map(u=> <tr key={u.id} className="border-t"><td className="p-3">{u.name}</td><td className="p-3">{u.email}</td><td className="p-3">{u.role}</td><td className="p-3">{u.isActive?"Yes":"No"}</td></tr>)}</tbody></table></div></section>;
}
