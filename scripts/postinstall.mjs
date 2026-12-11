                                                                                                           
                                                                                    
import { existsSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const cli = path.join(process.cwd(), "node_modules", "prisma", "build", "index.js");
if (!existsSync(cli)) process.exit(0);
const r = spawnSync(process.execPath, [cli, "generate"], { stdio: "inherit", cwd: process.cwd(), env: process.env });
if (r.status !== 0) console.warn("\nCảnh báo: chưa sinh được Prisma Client. Hãy chạy sau: npm run db:generate\n");
process.exit(0);
