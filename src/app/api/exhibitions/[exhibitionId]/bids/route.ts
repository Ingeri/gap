import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth, UnauthorizedError } from "@/lib/auth-guard";
import { logActivity } from "@/lib/audit";

const schema = z.object({ artworkId: z.string().min(1), amount: z.number().positive().max(99999999) });
type Context = { params: Promise<{ exhibitionId: string }> };

export async function GET(req: Request, { params }: Context) {
  const { exhibitionId } = await params;
  const artworkId = new URL(req.url).searchParams.get("artworkId");
  if (!artworkId) return Response.json({ error: "artworkId is required" }, { status: 400 });
  const bids = await prisma.bid.findMany({ where: { exhibitionId, artworkId }, orderBy: { createdAt: "desc" }, take: 8, select: { amount: true, status: true, createdAt: true, bidder: { select: { name: true } } } });
  const highest = bids.filter((bid) => bid.status === "ACTIVE" || bid.status === "WINNING").sort((a, b) => Number(b.amount) - Number(a.amount))[0];
  return Response.json({ currentHighest: highest ? Number(highest.amount) : 0, bidCount: await prisma.bid.count({ where: { exhibitionId, artworkId, status: { not: "CANCELLED" } } },), recent: bids.map((bid) => ({ amount: Number(bid.amount), createdAt: bid.createdAt, bidder: bid.bidder.name ? `${bid.bidder.name.slice(0, 1)}.***` : "Bidder" })) });
}

export async function POST(req: Request, { params }: Context) {
  let user;
  try { user = await requireAuth(); } catch (error) { if (error instanceof UnauthorizedError) return Response.json({ error: "Sign in to bid" }, { status: 401 }); throw error; }
  let body: unknown;
  try { body = await req.json(); } catch { return Response.json({ error: "Invalid request" }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  const { exhibitionId } = await params;
  try {
    const created = await prisma.$transaction(async (tx) => {
      const exhibition = await tx.exhibition.findFirst({ where: { id: exhibitionId, isCurrent: true }, select: { id: true } });
      if (!exhibition) throw new Error("EXHIBITION_CLOSED");
      const link = await tx.exhibitionArtwork.findUnique({ where: { exhibitionId_artworkId: { exhibitionId, artworkId: parsed.data.artworkId } }, include: { artwork: true } });
      if (!link) throw new Error("ARTWORK_NOT_IN_EXHIBITION");
      if (!link.artwork.isAuctionEnabled) throw new Error("AUCTION_DISABLED");
      const highest = await tx.bid.findFirst({ where: { exhibitionId, artworkId: parsed.data.artworkId, status: { in: ["ACTIVE", "WINNING"] } }, orderBy: { amount: "desc" } });
      if (highest && parsed.data.amount <= Number(highest.amount)) throw new Error("BID_TOO_LOW");
      if (!highest && link.artwork.startingBid && parsed.data.amount < Number(link.artwork.startingBid)) throw new Error("BELOW_STARTING_BID");
      await tx.bid.updateMany({ where: { exhibitionId, artworkId: parsed.data.artworkId, status: { in: ["ACTIVE", "WINNING"] } }, data: { status: "OUTBID" } });
      if (highest && highest.bidderId !== user.id) await tx.notification.create({ data: { userId: highest.bidderId, type: "BID_OUTBID", title: "You've been outbid", message: `A new bid was placed on ${link.artwork.title}.`, link: "/exhibition" } });
      const bid = await tx.bid.create({ data: { amount: parsed.data.amount, status: "WINNING", artworkId: parsed.data.artworkId, exhibitionId, bidderId: user.id } });
      if (link.artwork.artistId) await tx.notification.create({ data: { userId: link.artwork.artistId, type: "BID_RECEIVED", title: "New bid received", message: `${link.artwork.title} received a bid of ${parsed.data.amount}.`, link: "/artist/bids" } });
      return bid;
    });
    await logActivity({ actor: user, action: "BID_PLACED", entityType: "Bid", entityId: created.id, summary: "Placed a bid", metadata: { artworkId: parsed.data.artworkId, amount: parsed.data.amount } });
    return Response.json({ id: created.id, amount: Number(created.amount) }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "BID_TOO_LOW" || message === "BELOW_STARTING_BID") return Response.json({ error: "Bid must meet the starting bid and exceed the current highest bid." }, { status: 409 });
    if (["EXHIBITION_CLOSED", "ARTWORK_NOT_IN_EXHIBITION", "AUCTION_DISABLED"].includes(message)) return Response.json({ error: "This artwork is not accepting bids." }, { status: 400 });
    console.error(error);
    return Response.json({ error: "Unable to place bid" }, { status: 500 });
  }
}
