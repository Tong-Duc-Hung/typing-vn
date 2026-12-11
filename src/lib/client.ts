/** Lỗi API giữ mã trạng thái và mã nghiệp vụ để giao diện xử lý nhất quán. */
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}
/** Gửi yêu cầu JSON và chuẩn hóa phản hồi lỗi thành ApiError. */
export async function api<T = unknown>(url: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const res = await fetch(url, {
    method: init?.method ?? (init?.body !== undefined ? "POST" : "GET"),
    headers: init?.body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    credentials: "same-origin",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data?.error?.code ?? "ERR", data?.error?.message ?? "Có lỗi xảy ra");
  return data as T;
}
