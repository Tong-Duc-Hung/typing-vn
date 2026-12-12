import { existsSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "prisma/config";

const envFile = path.join(process.cwd(), ".env");

if (existsSync(envFile)) {
  try {
    process.loadEnvFile(envFile);
  } catch (e) {
    console.warn(`Không đọc được ${envFile}: ${(e as Error).message}`);
  }
}

const databaseUrl = process.env.DATABASE_URL?.trim();
const directUrl = process.env.DIRECT_URL?.trim();

const needsDatabase = process.argv.some((a) =>
  ["migrate", "db", "studio"].includes(a)
);

if (needsDatabase && !directUrl) {
  throw new Error(
    "Chưa có DIRECT_URL. Hãy kiểm tra file .env và cấu hình kết nối trực tiếp từ Neon."
  );
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: directUrl || databaseUrl || "",
  },
});