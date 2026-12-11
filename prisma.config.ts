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

const url = process.env.DATABASE_URL?.trim();
                                                                                                  
const needsDatabase = process.argv.some((a) => ["migrate", "db", "studio"].includes(a));
if (needsDatabase && !url) {
  throw new Error("Chưa có DATABASE_URL. Hãy sao chép .env.example thành .env rồi điền thông tin kết nối PostgreSQL (xem SETUP_WINDOWS.md).");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  ...(url ? { datasource: { url } } : {}),
});
