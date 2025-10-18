"use client";

import TableTabs from "@/components/missions/table-tabs";
import {
  buildListMissionSubmissionsQuery,
  buildSearchMissionSubmissionsQuery,
  CountMissionSubmissionsByStatusDocument,
  GetMissionOptionsDocument,
} from "@/graghql/query";
import { MissionSubmissionStatus } from "@/lib/constant";
import { TabKey } from "@/lib/types";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PHXBadge, PHXDropdown, PHXTableV3 } from "phx-react";
import { PHXClientQueryV3 } from "phx-react";
import { useCallback, useEffect, useMemo, useState } from "react";

interface MissionSubmission {
  id: string;
  mission_id: string;
  mission?: {
    title: string;
  } | null;
  user_id: number;
  user?: {
    full_name: string | null;
  } | null;
  media_url: string;
  status: MissionSubmissionStatus;
  points_awarded: number | null;
  processed_at: string | null;
  created_at: string;
}

const fieldSort = "created_at";
const sortDirection = "desc";
const thHeader = [
  "Mission",
  "User",
  "Media",
  "Status",
  "Points awarded",
  "Processed at",
  "Created at",
];
const thBody = [
  "id",
  "mission",
  "user",
  "media_url",
  "status",
  "points_awarded",
  "processed_at",
  "created_at",
];

const ALL_MISSIONS = "all";

interface MissionOption {
  id: string;
  title: string;
}

const useMissionSubmissionCounts = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [counts, setCounts] = useState({
    all: 0,
    submitted: 0,
    processing: 0,
    approved: 0,
    rejected: 0,
  });

  const fetchCounts = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data } = await PHXClientQueryV3({
        query: CountMissionSubmissionsByStatusDocument,
      });

      const all = data?.all?.aggregate?.count ?? 0;
      const submitted = data?.submitted?.aggregate?.count ?? 0;
      const processing = data?.processing?.aggregate?.count ?? 0;
      const approved = data?.approved?.aggregate?.count ?? 0;
      const rejected = data?.rejected?.aggregate?.count ?? 0;

      setCounts({ all, submitted, processing, approved, rejected });
    } catch (error) {
      console.error("Failed to fetch mission submission counts:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  const missionSubmissionCounts = useMemo(
    () => ({
      all: counts.all,
      submitted: counts.submitted,
      processing: counts.processing,
      approved: counts.approved,
      rejected: counts.rejected,
    }),
    [counts]
  );

  return { missionSubmissionCounts, isLoading, refetch: fetchCounts };
};

export function MissionSubmissionsTable() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [tabKey, setTabKey] = useState<TabKey>("all");
  const [pagination, setPagination] = useState(0);
  const [isRefetchTable, setIsRefetchTable] = useState(false);
  const [missions, setMissions] = useState<MissionOption[]>([]);

  const { missionSubmissionCounts, isLoading } = useMissionSubmissionCounts();

  useEffect(() => {
    const fetchMissions = async () => {
      try {
        const { data } = await PHXClientQueryV3({
          query: GetMissionOptionsDocument,
        });
        setMissions(data?.robot_motion_missions ?? []);
      } catch (error) {
        console.error("Failed to fetch missions for filter:", error);
      }
    };

    fetchMissions();
  }, []);

  const missionIdParam = searchParams.get("missionId");
  const missionId = missionIdParam ?? ALL_MISSIONS;
  const selectedMissionId = missionId === ALL_MISSIONS ? undefined : missionId;

  const handleSelectMission = useCallback(
    (nextMissionId: string) => {
      const params = new URLSearchParams(searchParams.toString());

      if (nextMissionId === ALL_MISSIONS) {
        params.delete("missionId");
      } else {
        params.set("missionId", nextMissionId);
      }

      setPagination(0);
      setIsRefetchTable(true);

      const paramsString = params.toString();
      router.push(paramsString ? `${pathname}?${paramsString}` : pathname);
    },
    [pathname, router, searchParams]
  );

  const listQuery = buildListMissionSubmissionsQuery({
    pagination,
    fieldSort,
    sortDirection,
    status: tabKey,
    missionId: selectedMissionId,
  });

  const searchQuery = buildSearchMissionSubmissionsQuery({
    pagination,
    fieldSort,
    sortDirection,
    status: tabKey,
    missionId: selectedMissionId,
  });

  const missionDropdownOptions = useMemo(() => {
    return [
      {
        id: ALL_MISSIONS,
        content: "All",
        active: missionId === ALL_MISSIONS,
        onClick: () => {
          handleSelectMission(ALL_MISSIONS);
        },
      },
      ...missions.map((mission) => ({
        id: mission.id,
        content: mission.title,
        active: missionId === mission.id,
        onClick: () => {
          handleSelectMission(mission.id);
        },
      })),
    ];
  }, [handleSelectMission, missionId, missions]);

  const missionDropdownLabel = useMemo(() => {
    if (missionId === ALL_MISSIONS) {
      return "Mission: All";
    }

    const mission = missions.find((item) => item.id === missionId);
    return mission ? `Mission: ${mission.title}` : "Mission: All";
  }, [missionId, missions]);

  const thBodyComponent = {
    mission: (_: unknown, item: MissionSubmission) => (
      <span className="font-medium">{item.mission?.title ?? "-"}</span>
    ),
    user: (_: unknown, item: MissionSubmission) => (
      <span className="font-medium">{item.user?.full_name ?? "-"}</span>
    ),
    status: (value: MissionSubmission["status"]) => {
      switch (value) {
        case MissionSubmissionStatus.Submitted:
          return <PHXBadge type="default" text="Submitted" />;
        case MissionSubmissionStatus.Processing:
          return <PHXBadge type="warning" text="Processing" />;
        case MissionSubmissionStatus.Approved:
          return <PHXBadge type="success" text="Approved" />;
        case MissionSubmissionStatus.Rejected:
          return <PHXBadge type="danger" text="Rejected" />;
        default:
          return <span className="text-gray-700 capitalize">{value}</span>;
      }
    },
    media_url: (value: string) => (
      <a
        href={value}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 underline"
      >
        View media
      </a>
    ),
    points_awarded: (value: number | null) => (
      <span className="font-medium">{value ?? 0} points</span>
    ),
    processed_at: (value: string | null) => (
      <span className="text-gray-500">
        {value ? new Date(value).toLocaleString() : "-"}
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
            name: "All",
            count: missionSubmissionCounts.all,
            key: "all",
          },
          {
            name: "Submitted",
            count: missionSubmissionCounts.submitted,
            key: "submitted",
          },
          {
            name: "Processing",
            count: missionSubmissionCounts.processing,
            key: "processing",
          },
          {
            name: "Approved",
            count: missionSubmissionCounts.approved,
            key: "approved",
          },
          {
            name: "Rejected",
            count: missionSubmissionCounts.rejected,
            key: "rejected",
          },
        ]}
        onChange={(newTabKey) => {
          setTabKey(newTabKey);
          setPagination(0);
          setIsRefetchTable(true);
        }}
        isLoading={isLoading}
      />

      <PHXDropdown
        buttonContent={missionDropdownLabel}
        options={missionDropdownOptions}
      />

      <PHXTableV3
        editActionLink="/mission-submissions/"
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
  );
}
