   
                                                                                          
                                                                                           
                                                                                                                    
                                                                     
                                                       
   
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { describeDbError, parseDatabaseUrl, splitSchema, type ParsedDbUrl } from "../src/server/db-errors";

const root = process.cwd();
const [cmd = "", ...flags] = process.argv.slice(2);
const soft = flags.includes("--soft");

const log = (s = "") => console.log(s);
const fail = (s: string): never => {
  console.error(`\n✗ ${s}\n`);
  process.exit(1);
};

const envFile = path.join(root, ".env");
if (existsSync(envFile)) {
  try {
    process.loadEnvFile(envFile);
  } catch (e) {
    console.warn(`Cảnh báo: không đọc được .env (${(e as Error).message})`);
  }
}

function prismaCli(): string | null {
  const f = path.join(root, "node_modules", "prisma", "build", "index.js");
  return existsSync(f) ? f : null;
}

function runPrisma(args: string[]): number {
  const cli = prismaCli();
  if (!cli) {
    console.error("Chưa cài thư viện của dự án (thiếu node_modules/prisma). Chạy: npm ci");
    return 1;
  }
  const r = spawnSync(process.execPath, [cli, ...args], { stdio: "inherit", cwd: root, env: process.env });
  return r.status ?? 1;
}

async function connect(v: ParsedDbUrl, connectionString: string) {
  let pg: typeof import("pg");
  try {
    pg = (await import("pg")).default as unknown as typeof import("pg");
  } catch {
    return fail("Chưa cài thư viện của dự án (thiếu gói pg). Chạy: npm ci");
  }
  const client = new pg.Client({ connectionString, connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
  } catch (e) {
    const p = describeDbError(e, v);
    return fail(p ? p.message : `Không kết nối được PostgreSQL: ${(e as Error).message}`);
  }
  return client;
}

function loadUrl() {
  const parsed = parseDatabaseUrl(process.env.DATABASE_URL);
  if (!parsed.ok) return fail(parsed.problem.message);
  return parsed;
}

async function check(): Promise<void> {
  const parsed = loadUrl();
  const v = parsed.value;
  const { connectionString, schema } = splitSchema(parsed.url);
  if (!/^[A-Za-z0-9_]+$/.test(schema)) fail(`Tên schema "${schema}" trong DATABASE_URL không hợp lệ (chỉ chữ, số, gạch dưới).`);
  log(`Kiểm tra kết nối: tài khoản "${v.user}" → ${v.host}:${v.port}/${v.database} (schema ${schema})`);
  const client = await connect(v, connectionString);
  const problems: string[] = [];
  try {
    const info = (await client.query("select current_user as u, current_database() as d, current_setting('server_version') as v, current_setting('server_encoding') as enc, (select rolsuper from pg_roles where rolname = current_user) as su")).rows[0];
    log(`✓ Kết nối thành công. PostgreSQL ${info.v}, mã hóa ${info.enc}.`);
    if (info.su) problems.push("Tài khoản đang dùng là SUPERUSER. Nên tạo tài khoản riêng cho ứng dụng (xem SETUP_WINDOWS.md).");
    if (info.enc !== "UTF8") problems.push(`Database dùng mã hóa ${info.enc}, không phải UTF8: tiếng Việt có thể lưu sai. Hãy tạo lại database với ENCODING 'UTF8'.`);
    const canCreate = (await client.query("select has_schema_privilege(current_user, $1, 'CREATE') as ok", [schema])).rows[0]?.ok;
    if (canCreate === false) problems.push(`Tài khoản "${v.user}" không có quyền CREATE trên schema "${schema}": migration sẽ lỗi. Cấp quyền theo SETUP_WINDOWS.md (bước cấp quyền).`);
    const reg = (await client.query("select to_regclass($1)::text as t", [`"${schema}"."_prisma_migrations"`])).rows[0]?.t;
    const dir = path.join(root, "prisma", "migrations");
    const wanted = existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort() : [];
    if (!reg) {
      problems.push("Chưa áp dụng migration nào (database còn trống). Chạy: npm run db:migrate");
    } else {
      const applied = new Set((await client.query(`select migration_name from "${schema}"."_prisma_migrations" where finished_at is not null and rolled_back_at is null`)).rows.map((r: { migration_name: string }) => r.migration_name));
      const missing = wanted.filter((n) => !applied.has(n));
      if (missing.length) problems.push(`Còn ${missing.length} migration chưa áp dụng: ${missing.join(", ")}. Chạy: npm run db:migrate`);
      else log(`✓ Đã áp dụng đủ ${wanted.length} migration.`);
      const hasUser = (await client.query("select to_regclass($1)::text as t", [`"${schema}"."User"`])).rows[0]?.t;
      if (!hasUser) problems.push('Không thấy bảng "User": schema chưa đúng hoặc migration chưa chạy xong.');
    }
  } catch (e) {
    const p = describeDbError(e, v);
    problems.push(p ? p.message : `Lỗi khi đọc database: ${(e as Error).message}`);
  } finally {
    await client.end().catch(() => undefined);
  }
  if (problems.length) {
    console.error("");
    for (const p of problems) console.error(`✗ ${p}`);
    process.exit(1);
  }
  log("✓ Database sẵn sàng. Chạy website: npm run dev");
}

async function migrate(): Promise<void> {
  const parsed = loadUrl();
  const { connectionString } = splitSchema(parsed.url);
  log(`Áp dụng migration vào ${parsed.value.host}:${parsed.value.port}/${parsed.value.database}...`);
  const client = await connect(parsed.value, connectionString);
  await client.end().catch(() => undefined);
  const code = runPrisma(["migrate", "deploy"]);
  if (code !== 0) fail("Prisma báo lỗi khi áp dụng migration (xem thông báo phía trên).");
  log("✓ Xong. Kiểm tra lại bằng: npm run db:check");
}

function generate(): void {
  const code = runPrisma(["generate"]);
  if (code !== 0) {
    if (soft) {
      console.warn("\nCảnh báo: chưa sinh được Prisma Client. Sau khi cài xong hãy chạy: npm run db:generate\n");
      return;
    }
    fail("Prisma generate lỗi (xem thông báo phía trên).");
  }
}

switch (cmd) {
  case "check":
    await check();
    break;
  case "migrate":
    await migrate();
    break;
  case "generate":
    generate();
    break;
  default:
    fail('Lệnh không hợp lệ. Dùng: "check", "migrate" hoặc "generate".');
}
