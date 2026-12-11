import { hash, verify } from "@node-rs/argon2";

                                                                                      
const OPTS = { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

/** Băm mật khẩu với tham số Argon2 thống nhất trước khi lưu vào cơ sở dữ liệu. */
export const hashPassword = (plain: string): Promise<string> => hash(plain, OPTS);

/** So sánh mật khẩu bằng verifier Argon2 và trả false nếu hash không hợp lệ. */
export async function verifyPassword(hashed: string, plain: string): Promise<boolean> {
  try {
    return await verify(hashed, plain);
  } catch {
    return false;
  }
}

                                                                     
let dummy: Promise<string> | null = null;
/** Mô phỏng chi phí kiểm tra mật khẩu khi email không tồn tại để giảm dò tài khoản. */
export async function burnPasswordCheck(plain: string): Promise<void> {
  dummy ??= hashPassword("khong-ton-tai-" + Math.random());
  await verifyPassword(await dummy, plain);
}
