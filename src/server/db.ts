import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { parseDatabaseUrl, splitSchema } from "./db-errors";

const g = globalThis as unknown as { __prisma?: PrismaClient };

function createClient(): PrismaClient {
                                                                                                                             
  const parsed = parseDatabaseUrl(process.env.DATABASE_URL);
  if (!parsed.ok) {
                                                                                                                  
    return new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  }
  const { connectionString, schema } = splitSchema(parsed.url);
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }, { schema }) });
}

export const prisma: PrismaClient = g.__prisma ?? createClient();

if (process.env.NODE_ENV !== "production") g.__prisma = prisma;
