"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RoadmapRefresh() {
  const router = useRouter();

  useEffect(() => {
    router.refresh();
  }, [router]);

  return null;
}
