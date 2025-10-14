interface SortParams {
  pagination: number;
  fieldSort: string;
  sortDirection: "asc" | "desc" | "asc_nulls_last" | "desc_nulls_last";
  status?: string;
}

export const buildListMissionsQuery = ({
  pagination,
  fieldSort,
  sortDirection,
  status,
}: SortParams) => {
  return {
    keyResult: "robot_motion_missions",
    query: `
      query Missions {
        robot_motion_missions(
          limit: 10,
          offset: ${pagination * 10},
          order_by: {${fieldSort}: ${sortDirection}},
          where: {
            deleted_at: {_is_null: true},
            ${
              status !== "all"
                ? `is_active: {_eq: ${status === "active" ? "true" : "false"}}`
                : ""
            }
          }
        ) {
          id
          title
          description
          frequency_type
          is_active
          is_spotlight
          media_type
          priority
          reward_points
          created_at
          mission_submissions_aggregate(where: {deleted_at: {_is_null: true}}) {
            aggregate {
              count
            }
          }
        }

        robot_motion_missions_aggregate(
          where: {
            deleted_at: {_is_null: true},
            ${
              status !== "all"
                ? `is_active: {_eq: ${status === "active" ? "true" : "false"}}`
                : ""
            }
          }
        ) {
          aggregate {
            count
          }
        }
      }
    `,
  };
};

export const buildSearchMissionsQuery = ({
  pagination,
  fieldSort,
  sortDirection,
  status,
  searchTerm = "",
}: SortParams & { searchTerm?: string }) => {
  return {
    enable: !!searchTerm,
    keyResult: "robot_motion_missions",
    query: `
      query SearchMissions {
        robot_motion_missions(
          limit: 10,
          offset: ${pagination * 10},
          order_by: {${fieldSort}: ${sortDirection}},
          where: {
            _or: [
              {title: {_ilike: "%${searchTerm}%"}},
              {description: {_ilike: "%${searchTerm}%"}}
            ],
            deleted_at: {_is_null: true},
            ${
              status !== "all"
                ? `is_active: {_eq: ${status === "active" ? "true" : "false"}}`
                : ""
            }
          }
        ) {
          id
          title
          description
          frequency_type
          is_active
          is_spotlight
          media_type
          priority
          reward_points
          created_at
          mission_submissions_aggregate(where: {deleted_at: {_is_null: true}}) {
            aggregate {
              count
            }
          }
        }

        robot_motion_missions_aggregate(
          where: {
            _or: [
              {title: {_ilike: "%${searchTerm}%"}},
              {description: {_ilike: "%${searchTerm}%"}}
            ],
            deleted_at: {_is_null: true},
            ${
              status !== "all"
                ? `is_active: {_eq: ${status === "active" ? "true" : "false"}}`
                : ""
            }
          }
        ) {
          aggregate {
            count
          }
        }
      }
    `,
  };
};

export const CountMissionsByStatusDocument = `
  query CountMissionsByStatus  {
    active_missions: robot_motion_missions_aggregate(where: {is_active: {_eq: true}, deleted_at: {_is_null: true}}) {
      aggregate {
        count
      }
    }
    inactive_missions: robot_motion_missions_aggregate(where: {is_active: {_eq: false}, deleted_at: {_is_null: true}}) {
      aggregate {
        count
      }
    }
  }
`;
