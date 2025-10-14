"use client";

import { DeleteMissionModal } from "@/components/missions/delete-mission-modal";
import TableTabs from "@/components/missions/table-tabs";
import {
  buildListMissionsQuery,
  buildSearchMissionsQuery,
  CountMissionsByStatusDocument,
} from "@/graghql/query";
import { TabKey } from "@/lib/types";
import { useRouter } from "next/navigation";
import { PHXBadge, PHXTableV3 } from "phx-react";
import { PHXClientQueryV3 } from "phx-react";
import { useCallback, useEffect, useMemo, useState } from "react";

interface Mission {
  id: string;
  title: string;
  description: string;
  frequency_type: string;
  is_active: boolean;
  is_spotlight: boolean;
  media_type: string;
  priority: number;
  reward_points: number;
  created_at: string;
  mission_submissions_aggregate: {
    aggregate: {
      count: number;
    };
  };
}

const useMissionCounts = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [counts, setCounts] = useState<{ active: number; inactive: number }>({
    active: 0,
    inactive: 0,
  });

  const fetchCounts = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data } = await PHXClientQueryV3({
        query: CountMissionsByStatusDocument,
      });
      const active = data?.active_missions?.aggregate?.count || 0;
      const inactive = data?.inactive_missions?.aggregate?.count || 0;
      setCounts({ active, inactive });
    } catch (error) {
      console.error("Failed to fetch quiz counts:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  const missionCounts = useMemo(
    () => ({
      active: counts.active,
      inactive: counts.inactive,
    }),
    [counts]
  );

  return { missionCounts, isLoading, refetch: fetchCounts };
};

const fieldSort = "id";
const sortDirection = "desc";
const thHeader = [
  "Tilte",
  "Status",
  "Frequency",
  "Spotlight",
  "Reward points",
  "Mission submissions",
  "Created at",
];
const thBody = [
  "id",
  "title",
  "is_active",
  "frequency_type",
  "is_spotlight",
  "reward_points",
  "mission_submissions_aggregate",
  "created_at",
];

export function MissionTable() {
  const router = useRouter();
  const [tabKey, setTabKey] = useState<TabKey>("active");
  const [pagination, setPagination] = useState(0);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMissionIds, setSelectedMissionIds] = useState<string[]>([]);
  const [isRefetchTable, setIsRefetchTable] = useState(false);

  const { missionCounts, isLoading } = useMissionCounts();

  const listQuery = buildListMissionsQuery({
    pagination,
    fieldSort,
    sortDirection,
    status: tabKey,
  });

  const searchQuery = buildSearchMissionsQuery({
    pagination,
    fieldSort,
    sortDirection,
    status: tabKey,
  });

  const thBodyComponent = {
    title: (value: string) => (
      <p className="w-full font-medium text-gray-900">{value}</p>
    ),
    frequency_type: (value: string) => (
      <span className="text-gray-700 capitalize">{value}</span>
    ),
    is_active: (value: boolean) => {
      console.log(value);
      switch (value) {
        case true:
          return <PHXBadge type="success" text="Active" />;
        case false:
          return <PHXBadge type="default" text="Inactive" />;
        default:
          break;
      }
    },
    is_spotlight: (value: boolean) => {
      switch (value) {
        case true:
          return <PHXBadge type="success" text="Yes" />;
        case false:
          return <PHXBadge type="default" text="No" />;
        default:
          break;
      }
    },
    reward_points: (value: number) => (
      <span className="font-medium text-yellow-600">{value} points</span>
    ),
    mission_submissions_aggregate: (_: unknown, item: Mission) => (
      <span className="font-medium">
        {item.mission_submissions_aggregate?.aggregate?.count || 0}
      </span>
    ),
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
            count: missionCounts.active,
            key: "active",
          },
          {
            name: "Inactive",
            count: missionCounts.inactive,
            key: "inactive",
          },
        ]}
        onChange={(tabKey) => {
          setTabKey(tabKey);
          setIsRefetchTable(true);
        }}
        isLoading={isLoading}
      />

      <PHXTableV3
        editActionLink="/missions/"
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
        selectedAllPeople={{
          enable: true,
        }}
        selectedBtn={[
          {
            content: "Delete missions",
            // @ts-expect-error type from PHX library
            type: "danger",
            onClick: ((rows: Mission[]) => {
              const ids = rows.map((row) => row.id);
              setSelectedMissionIds(ids);
              setShowDeleteModal(true);
            }) as unknown as () => void,
          },
        ]}
        filterLoading={isRefetchTable}
        setHeaderLoading={() => {
          setIsRefetchTable(false);
        }}
      />

      {showDeleteModal && (
        <DeleteMissionModal
          show={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          selectedMissionIds={selectedMissionIds}
          onDeleteSuccess={() => {
            setIsRefetchTable(true);
            setSelectedMissionIds([]);
          }}
          content="Are you sure you want to delete these missions?"
        />
      )}
    </div>
  );
}
