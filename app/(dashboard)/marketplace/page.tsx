"use client";

import { RewardTable } from "@/components/marketplace/reward-table";
import { useRouter } from "next/navigation";
import { PHXCard, PHXHeaderBar } from "phx-react";

export default function Marketplace() {
  const router = useRouter();

  return (
    <>
      <PHXHeaderBar
        title="Marketplace"
        addNew
        addNewText="Create reward"
        onAdd={() => {
          router.push("/marketplace/add");
        }}
      />
      <PHXCard>
        <RewardTable />
      </PHXCard>
    </>
  );
}
