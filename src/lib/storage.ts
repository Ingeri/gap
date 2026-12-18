import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { mediaFileSchema } from "@/lib/validation/media";

export type StoredMedia = { url: string; publicId: string; provider: "LOCAL" | "CLOUDINARY" };

const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

function configureCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary storage requires CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.");
  }
  cloudinary.config({ cloud_name: CLOUDINARY_CLOUD_NAME, api_key: CLOUDINARY_API_KEY, api_secret: CLOUDINARY_API_SECRET });
}

export async function saveMedia(file: File, folder = "golden-art-painting"): Promise<StoredMedia> {
  const validation = mediaFileSchema.safeParse(file);
  if (!validation.success) throw new Error(validation.error.issues[0]?.message ?? "Invalid image.");
  const extension = extensions[file.type];
  const provider = (process.env.STORAGE_PROVIDER ?? "local").toLowerCase();

  if (provider === "local") {
    const filename = `${randomUUID()}.${extension}`;
    const uploadsDirectory = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDirectory, { recursive: true });
    await writeFile(path.join(uploadsDirectory, filename), Buffer.from(await file.arrayBuffer()));
    return { url: `/uploads/${filename}`, publicId: filename, provider: "LOCAL" };
  }

  if (provider !== "cloudinary") throw new Error("STORAGE_PROVIDER must be 'local' or 'cloudinary'.");
  configureCloudinary();
  const bytes = Buffer.from(await file.arrayBuffer());
  const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: "image" }, (error, uploaded) => {
      if (error || !uploaded) reject(error ?? new Error("Cloudinary upload failed."));
      else resolve(uploaded);
    });
    stream.end(bytes);
  });
  return { url: result.secure_url, publicId: result.public_id, provider: "CLOUDINARY" };
}

export async function deleteMedia(publicId: string, provider: "LOCAL" | "CLOUDINARY"): Promise<void> {
  if (provider === "CLOUDINARY") {
    configureCloudinary();
    await cloudinary.uploader.destroy(publicId);
    return;
  }
  if (!publicId || publicId.includes("/") || publicId.includes("\\") || publicId.includes("..")) throw new Error("Invalid local public ID.");
  const uploadsDirectory = path.resolve(process.cwd(), "public", "uploads");
  const targetPath = path.resolve(uploadsDirectory, publicId);
  if (!targetPath.startsWith(`${uploadsDirectory}${path.sep}`)) throw new Error("Invalid local public ID.");
  try { await unlink(targetPath); } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}
