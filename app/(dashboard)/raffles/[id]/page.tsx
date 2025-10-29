"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  PHXBadge,
  PHXCard,
  PHXClientQueryV3,
  PHXHeaderBar,
  PHXSkeleton,
  PHXTableV3,
} from "phx-react";
import {
  GetRaffleByIdDocument,
  buildListRaffleEntriesQuery,
  buildSearchRaffleEntriesQuery,
} from "@/graghql/query";

interface RaffleDetail {
  id: string;
  name: string;
  description: string | null;
  end_date: string | null;
  is_winner_drawn: boolean | null;
  reward_raffle_entries_aggregate: {
    aggregate: {
      count: number;
    } | null;
  } | null;
  winner_entry: Array<{
    id: string;
    player_id: string | null;
    player: {
      user: {
        email: string;
        full_name: string;
      };
    };
    claim_id: string | null;
    created_at: string;
  }>;
}

const fieldSort = "created_at";
const sortDirection = "desc";

const thHeader = ["Email", "Full Name", "Claimed On"];

const thBody = [
  "id",
  "player.user.email",
  "player.user.full_name",
  "created_at",
];

export default function RaffleDetails() {
  const router = useRouter();
  const params = useParams();
  const [raffle, setRaffle] = useState<RaffleDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefetchTable, setIsRefetchTable] = useState(false);
  const [pagination, setPagination] = useState(0);

  useEffect(() => {
    const fetchRaffle = async () => {
      try {
        setIsLoading(true);
        const { data } = await PHXClientQueryV3({
          query: GetRaffleByIdDocument,
          variables: { id: params.id },
        });
        const detail = data?.robot_motion_reward_catalog?.[0] ?? null;
        setRaffle(detail);
      } catch (error) {
        console.error("Failed to fetch raffle detail:", error);
        setRaffle(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRaffle();
  }, [params.id]);

  const winnerEntry = useMemo(
    () => raffle?.winner_entry?.[0] ?? null,
    [raffle?.winner_entry]
  );

  const totalEntries =
    raffle?.reward_raffle_entries_aggregate?.aggregate?.count ?? 0;

  const listQuery = useMemo(() => {
    if (!raffle?.id) return null;
    return buildListRaffleEntriesQuery({
      pagination,
      fieldSort,
      sortDirection,
      raffleId: raffle.id,
    });
  }, [pagination, raffle?.id]);

  const searchQuery = useMemo(() => {
    if (!raffle?.id) return null;
    return buildSearchRaffleEntriesQuery({
      pagination,
      fieldSort,
      sortDirection,
      raffleId: raffle.id,
    });
  }, [pagination, raffle?.id]);

  const renderStatus = () => {
    if (!raffle) {
      return null;
    }

    const endDate = raffle.end_date ? new Date(raffle.end_date) : null;
    const now = new Date();

    if (raffle.is_winner_drawn) {
      return (
        <div className="space-y-2">
          <PHXBadge type="default" text="Ended - Winner Drawn" />
          {winnerEntry && (
            <div className="space-y-1 text-sm text-gray-700">
              <p>
                <span className="font-medium">Winner Player ID:</span>{" "}
                {winnerEntry.player_id ?? "N/A"}
              </p>
              <p>
                <span className="font-medium">Winner Player Email:</span>{" "}
                {winnerEntry.player?.user?.email ?? "N/A"}
              </p>
              <p>
                <span className="font-medium">Winner Player Full Name:</span>{" "}
                {winnerEntry.player?.user?.full_name ?? "N/A"}
              </p>
              <p>
                <span className="font-medium">Winning Ticket ID:</span>{" "}
                {winnerEntry.id}
              </p>
              <p>
                <span className="font-medium">Drawn On:</span>{" "}
                {new Date(winnerEntry.created_at).toLocaleString()}
              </p>
            </div>
          )}
        </div>
      );
    }

    if (endDate && endDate < now) {
      return (
        <div className="space-y-2">
          <PHXBadge type="warning" text="Ended - Awaiting Draw" />
          <p className="text-sm text-gray-700">
            You need to manually draw a winner now.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        <PHXBadge type="success" text="Active" />
        <p className="text-sm text-gray-700">
          This raffle is active. Entries are being collected. A winner will be
          drawn after{" "}
          {raffle.end_date
            ? new Date(raffle.end_date).toLocaleString()
            : "the end date"}
          .
        </p>
      </div>
    );
  };

  return (
    <>
      {isLoading ? (
        <PHXSkeleton type="page" />
      ) : raffle ? (
        <div className="space-y-6">
          <PHXHeaderBar
            title={`Raffle Details: ${raffle.name}`}
            isCancel
            onCancel={() => router.back()}
            addNew={false}
          />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="col-span-2">
              <PHXCard primaryHeader title={`All Entries (${totalEntries})`}>
                <div className="space-y-2 text-sm text-gray-700">
                  <p>A complete list of all tickets for this raffle.</p>
                  <div className="overflow-x-auto">
                    <table className="hidden">
                      <thead>
                        <tr>
                          <th>Column</th>
                          <th>Description</th>
                          <th>Example</th>
                        </tr>
                      </thead>
                    </table>
                  </div>
                </div>

                {listQuery && searchQuery ? (
                  <PHXTableV3
                    router={router}
                    list={listQuery}
                    search={searchQuery}
                    pagination={pagination}
                    paginationData={(newPagination: number) => {
                      setPagination(newPagination);
                    }}
                    sortData={{}}
                    thBody={thBody}
                    thBodyComponent={{
                      created_at: (value: string) => (
                        <span className="text-gray-500">
                          {new Date(value).toLocaleString()}
                        </span>
                      ),
                    }}
                    thHeader={thHeader}
                    typeLoading={{ type: "table" }}
                    filterLoading={isRefetchTable}
                    setHeaderLoading={() => {
                      setIsRefetchTable(false);
                    }}
                  />
                ) : (
                  <div className="py-6 text-sm text-gray-700">
                    Entries will appear once the raffle data loads.
                  </div>
                )}
              </PHXCard>
            </div>

            <div className="space-y-4">
              <PHXCard primaryHeader title="Winner Status">
                <div className="space-y-4">
                  {renderStatus()}
                  {!raffle.is_winner_drawn && winnerEntry && (
                    <p className="text-sm text-gray-700">
                      Winner information is not finalized yet. Latest entry
                      shown for reference.
                    </p>
                  )}
                </div>
              </PHXCard>

              <PHXCard primaryHeader title="Raffle Overview">
                <div className="space-y-3 text-sm text-gray-700">
                  <p>
                    <span className="font-medium">Raffle ID:</span> {raffle.id}
                  </p>
                  <p>
                    <span className="font-medium">End Date:</span>{" "}
                    {raffle.end_date
                      ? new Date(raffle.end_date).toLocaleString()
                      : "N/A"}
                  </p>
                  <p>
                    <span className="font-medium">Total Entries:</span>{" "}
                    {totalEntries}
                  </p>
                  <p>
                    <span className="font-medium">Description:</span>{" "}
                    {raffle.description ?? "No description available."}
                  </p>
                </div>
              </PHXCard>
            </div>
          </div>
        </div>
      ) : (
        <PHXCard>
          <div className="p-6 text-gray-700">Raffle not found.</div>
        </PHXCard>
      )}
    </>
  );
}
