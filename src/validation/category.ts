import { DEFAULT_REQUIRED_ERROR } from "@/const/validation";
import { z } from "zod";

export const categoryEntrySchema = z.object({
  code: z
    .string({ required_error: DEFAULT_REQUIRED_ERROR })
    .min(1, "Mã không được để trống"),
  value: z
    .string({ required_error: DEFAULT_REQUIRED_ERROR })
    .min(1, "Tên không được để trống"),
});

export const categoryEntriesSchema = z.array(categoryEntrySchema);

export const categorySchema = z.object({
  code: z
    .string({ required_error: DEFAULT_REQUIRED_ERROR })
    .min(1, "Mã không được để trống"),
  name: z
    .string({ required_error: DEFAULT_REQUIRED_ERROR })
    .min(1, "Tên không được để trống"),
  isActive: z.boolean().default(false),
  description: z.string().default(""),
});
