"use client";

import TableTabs from "@/components/missions/table-tabs";
import { DeleteCodeModal } from "@/components/code-stock/delete-code-modal";
import {
  buildListRewardStockCodesQuery,
  buildSearchRewardStockCodesQuery,
  CountRewardStockCodesByStatusDocument,
} from "@/graghql/query";
import { TabKey } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PHXBadge, PHXCard, PHXHeaderBar, PHXTableV3 } from "phx-react";
import { PHXClientQueryV3 } from "phx-react";

const fieldSort = "created_at";
const sortDirection = "desc";

const thHeader = ["Code", "Reward", "Type", "Status", "Claimed by", "Created"];

const thBody = [
  "id",
  "code_value",
  "reward_catalog",
  "reward_catalog.type",
  "is_claimed",
  "reward_claim",
  "created_at",
];

const formatRewardType = (value: string | null | undefined) => {
  if (!value) return "-";
  switch (value) {
    case "gift_card":
      return "Gift Card";
    case "subscription":
      return "Subscription";
    default:
      return value;
  }
};

const useCodeStockCounts = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [counts, setCounts] = useState({
    total: 0,
    available: 0,
    claimed: 0,
  });

  const fetchCounts = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data } = await PHXClientQueryV3({
        query: CountRewardStockCodesByStatusDocument,
      });

      const total = data?.total?.aggregate?.count ?? 0;
      const available = data?.available?.aggregate?.count ?? 0;
      const claimed = data?.claimed?.aggregate?.count ?? 0;

      setCounts({ total, available, claimed });
    } catch (error) {
      console.error("Failed to fetch code stock counts:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  const codeStockCounts = useMemo(
    () => ({
      total: counts.total,
      available: counts.available,
      claimed: counts.claimed,
    }),
    [counts]
  );

  return { codeStockCounts, isLoading, refetch: fetchCounts };
};

export default function CodeStock() {
  const router = useRouter();
  const [tabKey, setTabKey] = useState<TabKey>("all");
  const [pagination, setPagination] = useState(0);
  const [isRefetchTable, setIsRefetchTable] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCodeIds, setSelectedCodeIds] = useState<string[]>([]);

  const { codeStockCounts, isLoading, refetch } = useCodeStockCounts();

  const listQuery = buildListRewardStockCodesQuery({
    pagination,
    fieldSort,
    sortDirection,
    status: tabKey,
  });

  const searchQuery = buildSearchRewardStockCodesQuery({
    pagination,
    fieldSort,
    sortDirection,
    status: tabKey,
  });

  const thBodyComponent = {
    code_value: (value: string) => (
      <span className="font-medium text-gray-900">{value}</span>
    ),
    reward_catalog: (
      _: unknown,
      item: { reward_catalog?: { name?: string } }
    ) => (
      <span className="text-gray-900">{item.reward_catalog?.name ?? "-"}</span>
    ),
    "reward_catalog.type": (
      _: unknown,
      item: { reward_catalog?: { type?: string | null } }
    ) => (
      <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
        {formatRewardType(item.reward_catalog?.type ?? null)}
      </span>
    ),
    is_claimed: (value: boolean) =>
      value ? (
        <PHXBadge type="default" text="Claimed" />
      ) : (
        <PHXBadge type="success" text="Available" />
      ),
    reward_claim: (
      _: unknown,
      item: {
        reward_claim?: {
          user_id?: number;
          user?: { email?: string; full_name?: string };
        };
      }
    ) => (
      <span className="text-gray-700">
        {item.reward_claim?.user_id
          ? `${item.reward_claim.user?.full_name}`
          : "—"}
      </span>
    ),
    created_at: (value: string) => (
      <span className="text-gray-500">{new Date(value).toLocaleString()}</span>
    ),
  };

  const tabs = [
    {
      name: "All",
      count: codeStockCounts.total,
      key: "all" as TabKey,
    },
    {
      name: "Available",
      count: codeStockCounts.available,
      key: "available" as TabKey,
    },
    {
      name: "Claimed",
      count: codeStockCounts.claimed,
      key: "claimed" as TabKey,
    },
  ];

  const handleTabChange = (nextTab: TabKey) => {
    setTabKey(nextTab);
    setPagination(0);
    setIsRefetchTable(true);
  };

  console.log(isRefetchTable);

  return (
    <div className="space-y-6">
      <PHXHeaderBar
        title="Code Stock Management"
        addNew
        addNewText="Add Code"
        onAdd={() => {
          router.push("/code-stock/add");
        }}
      />

      {/* <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Total Codes</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">
            {codeStockCounts.total}
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Available</p>
          <p className="mt-2 text-3xl font-semibold text-emerald-600">
            {codeStockCounts.available}
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Claimed</p>
          <p className="mt-2 text-3xl font-semibold text-indigo-600">
            {codeStockCounts.claimed}
          </p>
        </div>
      </div> */}

      <PHXCard>
        <div className="space-y-4">
          <TableTabs
            tabKey={tabKey}
            tabs={tabs}
            onChange={handleTabChange}
            isLoading={isLoading}
          />

          <PHXTableV3
            editActionLink="/code-stock/"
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
                content: "Delete codes",
                // @ts-expect-error type from PHX library
                type: "danger",
                onClick: ((rows: { id: string }[]) => {
                  const ids = rows.map((row) => row.id);
                  setSelectedCodeIds(ids);
                  setShowDeleteModal(true);
                }) as unknown as () => void,
              },
            ]}
            filterLoading={isRefetchTable}
            setHeaderLoading={() => {
              setIsRefetchTable(false);
              refetch();
            }}
          />
        </div>
      </PHXCard>

      {showDeleteModal && (
        <DeleteCodeModal
          show={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          selectedCodeIds={selectedCodeIds}
          onDeleteSuccess={() => {
            setIsRefetchTable(true);
            setSelectedCodeIds([]);
          }}
          content="Are you sure you want to delete these codes?"
        />
      )}
    </div>
  );
}
