"use client";

import { PlayerTable } from "@/components/players/player-table";
import { PHXCard, PHXHeaderBar } from "phx-react";

export default function Players() {
  return (
    <>
      <PHXHeaderBar title="Players" addNew={false} />
      <PHXCard>
        <PlayerTable />
      </PHXCard>
    </>
  );
}
