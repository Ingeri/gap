import { createInquirySchema } from "@/lib/validation/inquiry";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid JSON body." }, { status: 400 }); }
  const parsed = createInquirySchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Please check the form fields.", fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  if (parsed.data.website) return Response.json({ id: "", created: true }, { status: 201 });

  try {
    if (parsed.data.artworkId) {
      const artwork = await prisma.artwork.findUnique({ where: { id: parsed.data.artworkId }, select: { id: true } });
      if (!artwork) return Response.json({ error: "The selected artwork could not be found.", fieldErrors: { artworkId: ["Artwork not found."] } }, { status: 400 });
    }
    const inquiry = await prisma.inquiry.create({ data: {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      serviceSlug: parsed.data.serviceSlug || null,
      artworkId: parsed.data.artworkId || null,
      message: parsed.data.message,
    }, select: { id: true } });
    return Response.json({ id: inquiry.id, created: true }, { status: 201 });
  } catch (error) {
    console.error("Inquiry creation failed:", error);
    return Response.json({ error: "Unable to send your inquiry. Please try again." }, { status: 500 });
  }
}
