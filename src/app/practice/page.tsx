import PracticeClient from "@/features/practice/ui/PracticeClient";
import { requirePageUser } from "@/features/auth/server/page-session";

export default async function Page() {
  await requirePageUser();
  return <PracticeClient initialTab="CUSTOM_TEXT" />;
}
