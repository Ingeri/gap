import { requireAdmin, UnauthorizedError } from "@/lib/auth-guard";
import { deleteMediaSchema } from "@/lib/validation/media";
import { deleteMedia } from "@/lib/storage";

export async function DELETE(request: Request) {
  try {
    await requireAdmin(request);
    let body: unknown;
    try { body = await request.json(); } catch { return Response.json({ error: "Invalid JSON body." }, { status: 400 }); }
    const parsed = deleteMediaSchema.safeParse(body);
    if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
    await deleteMedia(parsed.data.publicId, parsed.data.provider);
    return Response.json({ deleted: true });
  } catch (error) {
    if (error instanceof UnauthorizedError) return Response.json({ error: error.message }, { status: 401 });
    console.error("Media deletion failed:", error);
    return Response.json({ error: "Unable to delete media." }, { status: 500 });
  }
}
