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
}: SortParams) => {
  return {
    enable: true,
    keyResult: "robot_motion_missions",
    query: `
      query SearchMissions {
        robot_motion_missions(
          limit: 10,
          offset: ${pagination * 10},
          order_by: {${fieldSort}: ${sortDirection}},
          where: {
            _or: [
              {title: {_ilike: "%@value%"}},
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
              {title: {_ilike: "%@value%"}},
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

export const GetMissionByIdDocument = `
  query GetMissionById($id: uuid!) {
    robot_motion_missions(where: {id: {_eq: $id}, deleted_at: {_is_null: true}}) {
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
      minimum_length
      reset_time
      start_date
      end_date
      mission_submissions_aggregate(where: {deleted_at: {_is_null: true}}) {
        aggregate {
          count
        }
      }
    }
  }
`;
