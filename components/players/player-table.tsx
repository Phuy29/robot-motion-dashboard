"use client";

import {
  buildListPlayersQuery,
  buildSearchPlayersQuery,
} from "@/graghql/query";
import { useRouter } from "next/navigation";
import { PHXTableV3 } from "phx-react";
import { useMemo, useState } from "react";

const fieldSort = "created_at";
const sortDirection = "desc";
const thHeader = [
  "User ID",
  "Name",
  "Email",
  "Level",
  "Available Points",
  "Total Points",
  "Created At",
];
const thBody = [
  "id",
  "user_id",
  "user.full_name",
  "user.email",
  "level",
  "available_points",
  "total_points",
  "created_at",
];

export function PlayerTable() {
  const router = useRouter();
  const [pagination, setPagination] = useState(0);
  const [isRefetchTable, setIsRefetchTable] = useState(false);

  const listQuery = useMemo(
    () =>
      buildListPlayersQuery({
        pagination,
        fieldSort,
        sortDirection,
      }),
    [pagination]
  );

  const searchQuery = useMemo(
    () =>
      buildSearchPlayersQuery({
        pagination,
        fieldSort,
        sortDirection,
      }),
    [pagination]
  );

  const thBodyComponent = {
    user_id: (value: number) => <span className="font-medium">#{value}</span>,
    full_name: (value: string) => <span className="font-medium">{value}</span>,
    email: (value: string) => <span className="font-medium">{value}</span>,
    level: (value: number) => <span className="font-medium">Lv. {value}</span>,
    available_points: (value: number) => (
      <span className="font-medium">{value} pts</span>
    ),
    total_points: (value: number) => (
      <span className="font-medium">{value} pts</span>
    ),
    created_at: (value: string) => (
      <span className="text-gray-500">{new Date(value).toLocaleString()}</span>
    ),
  };

  return (
    <div className="space-y-4">
      <PHXTableV3
        editActionLink="/players/"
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
