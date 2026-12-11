   
                                                                                                  
                                                                                                           
   

export type DbProblemCode =
  | "NO_URL"                        
  | "BAD_URL"                                                 
  | "PLACEHOLDER"                                      
  | "REFUSED"                                    
  | "HOST"                          
  | "TIMEOUT"
  | "AUTH"                                   
  | "NO_DB"                         
  | "NO_TABLE"                          
  | "STARTING";                             

export interface DbProblem {
  code: DbProblemCode;
  message: string;
}

export interface ParsedDbUrl {
  host: string;
  port: string;
  database: string;
  user: string;
  schema: string;
}

export type ParseResult = { ok: true; value: ParsedDbUrl; url: URL } | { ok: false; problem: DbProblem };

const PLACEHOLDER = /YOUR_PASSWORD|MAT_KHAU|PASSWORD_HERE|<[^>]*>/i;

/** Phân tích DATABASE_URL và trả lỗi cấu hình dễ xử lý thay vì làm lộ lỗi kết nối thô. */
export function parseDatabaseUrl(raw: string | undefined): ParseResult {
  const s = raw?.trim();
  if (!s) {
    return { ok: false, problem: { code: "NO_URL", message: "Chưa có DATABASE_URL. Hãy sao chép .env.example thành .env rồi điền thông tin kết nối PostgreSQL của bạn." } };
  }
  if (PLACEHOLDER.test(s)) {
    return { ok: false, problem: { code: "PLACEHOLDER", message: "DATABASE_URL trong .env vẫn còn giá trị mẫu (YOUR_PASSWORD). Hãy thay bằng mật khẩu thật của tài khoản PostgreSQL bạn đã tạo." } };
  }
  let url: URL;
  try {
    url = new URL(s);
  } catch {
    return { ok: false, problem: { code: "BAD_URL", message: "DATABASE_URL không đúng định dạng. Dạng đúng: postgresql://TÀI_KHOẢN:MẬT_KHẨU@127.0.0.1:5432/TÊN_DATABASE?schema=public. Nếu mật khẩu có ký tự đặc biệt (@ : / # ? %) thì phải mã hóa phần trăm, ví dụ @ thành %40." } };
  }
  if (url.protocol !== "postgresql:" && url.protocol !== "postgres:") {
    return { ok: false, problem: { code: "BAD_URL", message: `DATABASE_URL phải bắt đầu bằng postgresql:// (đang là "${url.protocol}//").` } };
  }
  const database = decodeURIComponent(url.pathname.replace(/^\//, ""));
  if (!url.hostname || !database) {
    return { ok: false, problem: { code: "BAD_URL", message: "DATABASE_URL thiếu máy chủ hoặc tên database. Dạng đúng: postgresql://TÀI_KHOẢN:MẬT_KHẨU@127.0.0.1:5432/typing_vn?schema=public" } };
  }
  return {
    ok: true,
    url,
    value: {
      host: url.hostname,
      port: url.port || "5432",
      database,
      user: decodeURIComponent(url.username),
      schema: url.searchParams.get("schema") || "public",
    },
  };
}

                                                                                                        
/** Tách schema khỏi URL để driver nhận chuỗi kết nối và tên schema riêng. */
export function splitSchema(url: URL): { connectionString: string; schema: string } {
  const u = new URL(url.toString());
  const schema = u.searchParams.get("schema") || "public";
  u.searchParams.delete("schema");
  return { connectionString: u.toString(), schema };
}

interface Probe {
  code?: string;
  text: string;
}

                                                                                           
function probe(e: unknown, depth = 0, out: Probe[] = []): Probe[] {
  if (e == null || depth > 5) return out;
  if (typeof e === "string") {
    out.push({ text: e });
    return out;
  }
  if (typeof e !== "object") return out;
  const o = e as { code?: unknown; message?: unknown; cause?: unknown; errors?: unknown; meta?: unknown };
  out.push({ code: typeof o.code === "string" ? o.code : undefined, text: typeof o.message === "string" ? o.message : "" });
  if (o.meta && typeof o.meta === "object") {
    const m = o.meta as { driverAdapterError?: unknown };
    if (m.driverAdapterError) probe(m.driverAdapterError, depth + 1, out);
  }
  if (o.cause) probe(o.cause, depth + 1, out);
  if (Array.isArray(o.errors)) for (const x of o.errors) probe(x, depth + 1, out);
  return out;
}

const hasCode = (ps: Probe[], ...codes: string[]) => ps.some((p) => p.code && codes.includes(p.code));
const hasText = (ps: Probe[], re: RegExp) => ps.some((p) => re.test(p.text));

   
                                                                                      
                                                            
   
/** Chuyển lỗi Prisma hoặc kết nối thành thông báo an toàn có hướng dẫn khắc phục. */
export function describeDbError(e: unknown, ctx?: Partial<ParsedDbUrl>): DbProblem | null {
  const ps = probe(e);
  if (!ps.length) return null;
  const where = ctx?.host ? ` (${ctx.host}:${ctx.port ?? "5432"})` : "";
  const db = ctx?.database ? `"${ctx.database}"` : "đã khai báo";
  const user = ctx?.user ? `"${ctx.user}"` : "đã khai báo";

  if (hasCode(ps, "ECONNREFUSED", "P1001") && !hasText(ps, /Authentication failed/i))
    return { code: "REFUSED", message: `Không kết nối được tới PostgreSQL${where}. PostgreSQL có thể chưa chạy hoặc sai cổng. Trên Windows: mở "Services" (services.msc), tìm "postgresql-x64-16" và bấm Start; kiểm tra cổng trong DATABASE_URL (mặc định 5432).` };
  if (hasCode(ps, "ENOTFOUND", "EAI_AGAIN"))
    return { code: "HOST", message: `Không tìm thấy máy chủ${where}. Trên máy cá nhân hãy dùng 127.0.0.1 hoặc localhost trong DATABASE_URL.` };
  if (hasCode(ps, "ETIMEDOUT", "ECONNRESET") || hasText(ps, /timeout expired|Connection terminated unexpectedly/i))
    return { code: "TIMEOUT", message: `Kết nối tới PostgreSQL${where} bị quá hạn hoặc bị ngắt. Kiểm tra PostgreSQL đang chạy và tường lửa không chặn cổng.` };
  if (hasCode(ps, "28P01", "28000", "P1000") || hasText(ps, /password authentication failed|Authentication failed|no pg_hba\.conf entry/i))
    return { code: "AUTH", message: `PostgreSQL từ chối tài khoản ${user}: sai tên tài khoản hoặc mật khẩu, hoặc tài khoản chưa được tạo. Kiểm tra lại username và mật khẩu trong DATABASE_URL (mật khẩu có ký tự đặc biệt phải mã hóa phần trăm).` };
  if (hasCode(ps, "3D000", "P1003") || hasText(ps, /database "[^"]*" does not exist/i))
    return { code: "NO_DB", message: `Database ${db} chưa tồn tại. Hãy tạo database (xem SETUP_WINDOWS.md, mục "Tạo database") rồi chạy lại.` };
  if (hasCode(ps, "57P03") || hasText(ps, /starting up|the database system is starting/i))
    return { code: "STARTING", message: "PostgreSQL đang khởi động, hãy chờ vài giây rồi thử lại." };
  if (hasCode(ps, "42P01", "P2021", "P2022") || hasText(ps, /relation "[^"]*" does not exist|does not exist in the current database/i))
    return { code: "NO_TABLE", message: "Database chưa có bảng cần thiết: chưa áp dụng migration. Chạy: npm run db:migrate" };
  return null;
}

