export type TabKey =
  | "all"
  | "active"
  | "inactive"
  | "ended"
  | "available"
  | "claimed"
  | "submitted"
  | "processing"
  | "approved"
  | "rejected";

export type SortParams = {
  pagination: number;
  fieldSort: string;
  sortDirection: "asc" | "desc";
  status: TabKey;
};
