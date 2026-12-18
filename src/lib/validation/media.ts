import { z } from "zod";

export const MAX_MEDIA_SIZE = 10 * 1024 * 1024;
export const safeImageMimeTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;

export const mediaFileSchema = z.custom<File>(
  (value) => typeof File !== "undefined" && value instanceof File,
  "A file is required.",
).refine((file) => safeImageMimeTypes.includes(file.type as (typeof safeImageMimeTypes)[number]), "Unsupported image type.")
  .refine((file) => file.size > 0 && file.size <= MAX_MEDIA_SIZE, "Image must be between 1 byte and 10 MB.");

export const deleteMediaSchema = z.object({
  publicId: z.string().trim().min(1).refine((id) => !id.includes(".."), "Invalid public ID.").refine((id) => !id.includes("/"), "Invalid public ID."),
  provider: z.enum(["LOCAL", "CLOUDINARY"]),
}).superRefine((value, context) => {
  if (value.provider === "LOCAL" && value.publicId.includes("\\")) {
    context.addIssue({ code: "custom", path: ["publicId"], message: "Invalid local public ID." });
  }
});
