"use client";

import TableTabs from "@/components/missions/table-tabs";
import { DeleteRewardModal } from "@/components/marketplace/delete-reward-modal";
import {
  buildListRewardsQuery,
  buildSearchRewardsQuery,
  CountRewardsByStatusDocument,
} from "@/graghql/query";
import { TabKey } from "@/lib/types";
import { useRouter } from "next/navigation";
import { PHXBadge, PHXTableV3 } from "phx-react";
import { PHXClientQueryV3 } from "phx-react";
import { useCallback, useEffect, useMemo, useState } from "react";

interface Reward {
  id: string;
  name: string;
  description: string;
  cost_points: number;
  stock: number;
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
}

const fieldSort = "created_at";
const sortDirection = "desc";
const thHeader = [
  "Name",
  "Description",
  "Type",
  "Cost",
  "Stock",
  "Status",
  "Created at",
];
const thBody = [
  "id",
  "name",
  "description",
  "type",
  "cost_points",
  "stock",
  "is_active",
  "created_at",
];

const useRewardCounts = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [counts, setCounts] = useState({ active: 0, inactive: 0 });

  const fetchCounts = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data } = await PHXClientQueryV3({
        query: CountRewardsByStatusDocument,
      });
      const active = data?.active_rewards?.aggregate?.count || 0;
      const inactive = data?.inactive_rewards?.aggregate?.count || 0;
      setCounts({ active, inactive });
    } catch (error) {
      console.error("Failed to fetch reward counts:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  const rewardCounts = useMemo(
    () => ({
      active: counts.active,
      inactive: counts.inactive,
    }),
    [counts]
  );

  return { rewardCounts, isLoading, refetch: fetchCounts };
};

export function RewardTable() {
  const router = useRouter();
  const [tabKey, setTabKey] = useState<TabKey>("active");
  const [pagination, setPagination] = useState(0);
  const [isRefetchTable, setIsRefetchTable] = useState(false);

  const { rewardCounts, isLoading, refetch } = useRewardCounts();

  const listQuery = buildListRewardsQuery({
    pagination,
    fieldSort,
    sortDirection,
    status: tabKey,
  });

  const searchQuery = buildSearchRewardsQuery({
    pagination,
    fieldSort,
    sortDirection,
    status: tabKey,
  });

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRewardIds, setSelectedRewardIds] = useState<string[]>([]);

  const handleDeleteSuccess = useCallback(() => {
    setShowDeleteModal(false);
    setSelectedRewardIds([]);
    setIsRefetchTable(true);
    refetch();
  }, [refetch]);

  const thBodyComponent = {
    name: (value: string) => (
      <p className="w-full font-medium text-gray-900">{value}</p>
    ),
    description: (value: string) => (
      <span className="text-gray-700 line-clamp-2 max-w-40 truncate">
        {value}
      </span>
    ),
    type: (value: string) => {
      switch (value) {
        case "subscription":
          return "Subscription";
        case "token":
          return "Token";
        case "gift_card":
          return "Gift card";
        case "raffle_entry":
          return "Raffle entry";
        default:
          return null;
      }
    },
    cost_points: (value: number) => (
      <span className="font-medium">{value} points</span>
    ),
    stock: (value: number) => <span className="font-medium">{value}</span>,
    is_active: (value: boolean) => {
      switch (value) {
        case true:
          return <PHXBadge type="success" text="Active" />;
        case false:
          return <PHXBadge type="default" text="Inactive" />;
        default:
          return null;
      }
    },
    created_at: (value: string) => (
      <span className="text-gray-500">{new Date(value).toLocaleString()}</span>
    ),
  };

  return (
    <div className="space-y-4">
      <TableTabs
        tabKey={tabKey}
        tabs={[
          {
            name: "Active",
            count: rewardCounts.active,
            key: "active",
          },
          {
            name: "Inactive",
            count: rewardCounts.inactive,
            key: "inactive",
          },
        ]}
        onChange={(newTabKey) => {
          setTabKey(newTabKey);
          setPagination(0);
          setIsRefetchTable(true);
        }}
        isLoading={isLoading}
      />

      <PHXTableV3
        editActionLink="/marketplace/"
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
          refetch();
        }}
        selectedAllPeople={{
          enable: true,
        }}
        selectedBtn={[
          {
            content: "Delete rewards",
            // @ts-expect-error type from PHX library
            type: "danger",
            onClick: ((rows: Reward[]) => {
              const ids = rows.map((row) => row.id);
              setSelectedRewardIds(ids);
              setShowDeleteModal(true);
            }) as unknown as () => void,
          },
        ]}
      />

      {showDeleteModal && (
        <DeleteRewardModal
          show={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          selectedRewardIds={selectedRewardIds}
          onDeleteSuccess={handleDeleteSuccess}
          content="Are you sure you want to delete the selected rewards?"
        />
      )}
    </div>
  );
}
