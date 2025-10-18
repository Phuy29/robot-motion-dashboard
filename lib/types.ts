export type TabKey =
  | "all"
  | "active"
  | "inactive"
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
