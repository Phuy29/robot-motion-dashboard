export type TabKey = "all" | "active" | "inactive";

export type SortParams = {
  pagination: number;
  fieldSort: string;
  sortDirection: "asc" | "desc";
  status: TabKey;
};
