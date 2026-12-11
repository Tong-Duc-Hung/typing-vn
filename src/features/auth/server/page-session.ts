import { redirect } from "next/navigation";
import { getUserOrNull } from "@/server/http";

                                                                      
/** Yêu cầu phiên hợp lệ cho trang server; chuyển khách chưa đăng nhập về luồng đăng nhập. */
export async function requirePageUser() {
  const user = await getUserOrNull();
  if (!user) redirect("/login");
  return user;
}
