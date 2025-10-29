"use client";

import TableTabs from "@/components/missions/table-tabs";
import {
  buildCountRafflesByStatusQuery,
  buildListRafflesQuery,
  buildSearchRafflesQuery,
} from "@/graghql/query";
import { TabKey } from "@/lib/types";
import { useEffect, useMemo, useState } from "react";
import { PHXBadge, PHXCard, PHXHeaderBar, PHXTableV3 } from "phx-react";
import { PHXClientQueryV3 } from "phx-react";
import { useRouter } from "next/navigation";

const fieldSort = "end_date";
const sortDirection = "asc_nulls_last";

const thHeader = [
  "Raffle Name",
  "Status",
  "End Date",
  "Total Entries",
  "Winner",
];

const thBody = [
  "id",
  "name",
  "is_winner_drawn",
  "end_date",
  "reward_raffle_entries_aggregate",
  "winner",
];

type Raffle = {
  id: string;
  name: string;
  end_date: string | null;
  is_winner_drawn: boolean | null;
  reward_raffle_entries_aggregate: {
    aggregate: {
      count: number;
    };
  } | null;
  reward_raffle_entries: Array<{
    id: string;
    player_id: string | null;
  }>;
};

const useRaffleCounts = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [counts, setCounts] = useState({ active: 0, ended: 0 });

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        setIsLoading(true);
        const currentTimestamp = new Date().toISOString();
        const { data } = await PHXClientQueryV3({
          query: buildCountRafflesByStatusQuery(currentTimestamp),
        });
        const active = data?.active?.aggregate?.count ?? 0;
        const ended = data?.ended?.aggregate?.count ?? 0;
        setCounts({ active, ended });
      } catch (error) {
        console.error("Failed to fetch raffle counts:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCounts();
  }, []);

  return { counts, isLoading };
};

export default function Raffles() {
  const [tabKey, setTabKey] = useState<TabKey>("active");
  const [pagination, setPagination] = useState(0);
  const [isRefetchTable, setIsRefetchTable] = useState(false);
  const router = useRouter();

  const { counts, isLoading } = useRaffleCounts();

  const listQuery = useMemo(
    () =>
      buildListRafflesQuery({
        pagination,
        fieldSort,
        sortDirection: sortDirection as
          | "asc"
          | "desc"
          | "asc_nulls_last"
          | "desc_nulls_last",
        status: tabKey,
      }),
    [pagination, tabKey]
  );

  const searchQuery = useMemo(
    () =>
      buildSearchRafflesQuery({
        pagination,
        fieldSort,
        sortDirection: sortDirection as
          | "asc"
          | "desc"
          | "asc_nulls_last"
          | "desc_nulls_last",
        status: tabKey,
      }),
    [pagination, tabKey]
  );

  const tabs = [
    { name: "Active Raffles", count: counts.active, key: "active" as TabKey },
    { name: "Ended Raffles", count: counts.ended, key: "ended" as TabKey },
  ];

  const thBodyComponent = {
    name: (value: string) => (
      <span className="font-medium text-gray-900">{value}</span>
    ),
    is_winner_drawn: (_: unknown, item: Raffle) => {
      const endDate = item.end_date ? new Date(item.end_date) : null;
      const now = new Date();

      if (!endDate || endDate >= now) {
        return <PHXBadge type="success" text="Active" />;
      }

      if (item.is_winner_drawn) {
        return <PHXBadge type="default" text="Ended - Winner Drawn" />;
      }

      return <PHXBadge type="warning" text="Ended - Awaiting Draw" />;
    },
    end_date: (value: string | null) => (
      <span className="text-gray-700">
        {value ? new Date(value).toLocaleString() : "N/A"}
      </span>
    ),
    reward_raffle_entries_aggregate: (_: unknown, item: Raffle) => (
      <span className="font-medium">
        {item.reward_raffle_entries_aggregate?.aggregate?.count ?? 0}
      </span>
    ),
    winner: (_: unknown, item: Raffle) => {
      const winner = item.reward_raffle_entries?.find(
        (entry) => entry.player_id
      )?.player_id;
      return <span className="text-gray-700">{winner ?? "N/A"}</span>;
    },
  };

  return (
    <div className="space-y-6">
      <PHXHeaderBar title="Raffles Management" addNew={false} />
      <PHXCard>
        <div className="space-y-4">
          <TableTabs
            tabKey={tabKey}
            tabs={tabs}
            onChange={(nextTab) => {
              setTabKey(nextTab);
              setPagination(0);
              setIsRefetchTable(true);
            }}
            isLoading={isLoading}
          />

          <PHXTableV3
            editActionLink="/raffles/"
            router={router}
            list={listQuery}
            search={searchQuery}
            pagination={pagination}
            paginationData={(newPagination: number) => {
              setPagination(newPagination);
            }}
            sortData={{}}
            thBody={thBody}
            thBodyComponent={thBodyComponent}
            thHeader={thHeader}
            typeLoading={{ type: "table" }}
            filterLoading={isRefetchTable}
            setHeaderLoading={() => {
              setIsRefetchTable(false);
            }}
          />
        </div>
      </PHXCard>
    </div>
  );
}
