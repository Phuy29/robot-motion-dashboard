export type TabKey =
  | "all"
  | "active"
  | "inactive"
  | "submitted"
  | "processing"
  | "completed"
  | "failed";

export type SortParams = {
  pagination: number;
  fieldSort: string;
  sortDirection: "asc" | "desc";
  status: TabKey;
};
