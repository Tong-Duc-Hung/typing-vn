import { api, publicUser } from "@/server/http";

/** Trả về hồ sơ công khai của người dùng đang có phiên hợp lệ. */
export const GET = api(async (_req, { user }) => ({ user: publicUser(user!) }));
