"use client";

import { MissionTable } from "@/components/missions/mission-table";
import { useRouter } from "next/navigation";
import { PHXCard, PHXHeaderBar } from "phx-react";

export default function Page() {
  const router = useRouter();

  return (
    <>
      <PHXHeaderBar
        title="Missions"
        addNew
        addNewText="Create mission"
        onAdd={() => {
          router.push("/missions/add");
        }}
      />
      <PHXCard>
        <MissionTable />
      </PHXCard>
    </>
  );
}
