import { requireAdmin, UnauthorizedError } from "@/lib/auth-guard";
import { mediaFileSchema } from "@/lib/validation/media";
import { saveMedia } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    await requireAdmin(request);
    const formData = await request.formData();
    const parsed = mediaFileSchema.safeParse(formData.get("file"));
    if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid file." }, { status: 400 });
    const folderValue = formData.get("folder");
    const folder = typeof folderValue === "string" && folderValue.trim() ? folderValue.trim() : undefined;
    const stored = await saveMedia(parsed.data, folder);
    return Response.json(stored, { status: 201 });
  } catch (error) {
    if (error instanceof UnauthorizedError) return Response.json({ error: error.message }, { status: 401 });
    if (error instanceof TypeError) return Response.json({ error: "Invalid multipart form data." }, { status: 400 });
    console.error("Media upload failed:", error);
    return Response.json({ error: "Unable to upload media." }, { status: 500 });
  }
}
