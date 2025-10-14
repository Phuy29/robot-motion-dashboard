"use client";

import { PHXCard, PHXHeaderBar } from "phx-react";
import { useRouter } from "next/navigation";

export default function Page() {
  const router = useRouter();

  return (
    <>
      <PHXHeaderBar
        title="Missions"
        addNewText=""
        isCancel
        onCancel={() => router.back()}
      />
      <PHXCard>Page</PHXCard>
    </>
  );
}
