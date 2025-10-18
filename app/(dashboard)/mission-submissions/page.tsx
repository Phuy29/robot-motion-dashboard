"use client";

import { MissionSubmissionsTable } from "@/components/missions/mission-submissions-table";
import { PHXCard, PHXHeaderBar } from "phx-react";

export default function MissionSubmissions() {
  return (
    <>
      <PHXHeaderBar title="Mission Submissions" addNew={false} />
      <PHXCard>
        <MissionSubmissionsTable />
      </PHXCard>
    </>
  );
}
