import { z } from "zod";

export const createInquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.email("Enter a valid email address."),
  phone: z.string().trim().optional(),
  serviceSlug: z.string().trim().optional(),
  artworkId: z.string().trim().optional(),
  message: z.string().trim().min(10, "Please add a little more detail.").max(2000),
  website: z.string().max(0, "Invalid submission.").optional(),
});
