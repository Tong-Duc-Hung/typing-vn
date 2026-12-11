import ProfileClient from "@/features/profile/ui/ProfileClient";
import { requirePageUser } from "@/features/auth/server/page-session";

export default async function Page() {
  const u = await requirePageUser();
  return <ProfileClient user={{ email: u.email, displayName: u.displayName, avatarUrl: u.avatarUrl, theme: u.theme }} />;
}
