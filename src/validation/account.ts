import { DEFAULT_REQUIRED_ERROR } from "@/const/validation";
import { z } from "zod";
import validator from "validator";
import moment, { Moment } from "moment";

export const accountGeneralSchema = z.object({
  username: z.string({ required_error: DEFAULT_REQUIRED_ERROR }),
  email: z.string().email({ message: "Email không hợp lệ" }).optional(),
  fullName: z.string().optional(),
  phoneNumber: z
    .string()
    .startsWith("0", "Số điện thoại không hợp lệ")
    .min(9, "Số điện thoại không hợp lệ")
    .refine(validator.isMobilePhone, "Số điện thoại không hợp lệ")
    .optional(),
});

export const accountDetailSchema = z.object({
  gender: z.number().optional(),
  department: z.number().optional(),
  position: z.number().optional(),
  province: z.string().optional(),
  district: z.string().optional(),
  ward: z.string().optional(),
  address: z.string().optional(),
});

export const updateAccountSchema = z.object({
  fullName: z.string({
    required_error: DEFAULT_REQUIRED_ERROR,
    message: DEFAULT_REQUIRED_ERROR,
  }),
  phoneNumber: z
    .string({
      required_error: DEFAULT_REQUIRED_ERROR,
      message: "Số điện thoại không hợp lệ",
    })
    .startsWith("0", "Số điện thoại không hợp lệ")
    .min(9, "Số điện thoại không hợp lệ")
    .refine(validator.isMobilePhone, "Số điện thoại không hợp lệ"),
  gender: z.number({ required_error: DEFAULT_REQUIRED_ERROR }),
  department: z.number({ required_error: DEFAULT_REQUIRED_ERROR }),
  position: z.number({ required_error: DEFAULT_REQUIRED_ERROR }),
  province: z.string({ required_error: DEFAULT_REQUIRED_ERROR }),
  district: z.string({ required_error: DEFAULT_REQUIRED_ERROR }),
  ward: z.string({ required_error: DEFAULT_REQUIRED_ERROR }),
  address: z.string({ required_error: DEFAULT_REQUIRED_ERROR }),
});

export const accountPasswordSchema = z
  .object({
    newPassword: z.string({ required_error: DEFAULT_REQUIRED_ERROR }),
    confirmPassword: z.string({ required_error: DEFAULT_REQUIRED_ERROR }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Mật khẩu không khớp",
    path: ["confirmPassword"],
  });
