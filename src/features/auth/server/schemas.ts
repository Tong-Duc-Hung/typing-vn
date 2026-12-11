import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().email("Email không hợp lệ").max(254);
export const passwordSchema = z.string()
  .min(8, "Mật khẩu tối thiểu 8 ký tự")
  .max(128)
  .regex(/[A-Z]/, "Mật khẩu phải có ít nhất 1 chữ hoa")
  .regex(/[a-z]/, "Mật khẩu phải có ít nhất 1 chữ thường")
  .regex(/[0-9]/, "Mật khẩu phải có ít nhất 1 chữ số")
  .regex(/[^A-Za-z0-9]/, "Mật khẩu phải có ít nhất 1 ký tự đặc biệt");
export const displayNameSchema = z.string().trim().min(1, "Tên hiển thị không được để trống").max(50);

export const registerSchema = z.object({ email: emailSchema, password: passwordSchema, passwordConfirm: z.string().min(1, "Vui lòng xác nhận mật khẩu"), displayName: displayNameSchema })
  .refine((value) => value.password === value.passwordConfirm, { path: ["passwordConfirm"], message: "Mật khẩu xác nhận không khớp" });
export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1).max(128) });
export const changePasswordSchema = z.object({ currentPassword: z.string().min(1).max(128), newPassword: passwordSchema });
export const deleteAccountSchema = z.object({ password: z.string().min(1).max(128) });
const avatarUrlSchema = z.string().trim().url().max(500).refine((url) => url.startsWith("https://"), "Chỉ chấp nhận đường dẫn https");
const avatarImageSchema = z.string().max(350_000).regex(/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/, "Ảnh đại diện không hợp lệ");
export const profileSchema = z.object({
  displayName: displayNameSchema.optional(),
  avatarUrl: z.union([avatarUrlSchema, avatarImageSchema, z.literal(""), z.null()]).optional(),
  theme: z.enum(["LIGHT", "DARK", "SYSTEM"]).optional(),
});
