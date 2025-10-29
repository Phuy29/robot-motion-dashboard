import { MissionSubmissionStatus } from "@/lib/constant";

interface SortParams {
  pagination: number;
  fieldSort: string;
  sortDirection: "asc" | "desc" | "asc_nulls_last" | "desc_nulls_last";
  status?: string;
  missionId?: string;
  type?: string;
  raffleId?: string;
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

export const GetRaffleByIdDocument = `
  query GetRaffleById($id: uuid!) {
    robot_motion_reward_catalog(
      where: {id: {_eq: $id}, deleted_at: {_is_null: true}}
    ) {
      id
      name
      description
      end_date
      is_winner_drawn
      reward_raffle_entries_aggregate(where: {deleted_at: {_is_null: true}}) {
        aggregate {
          count
        }
      }
      winner_entry:  reward_raffle_entries(
        where: {
          deleted_at: {_is_null: true},
          is_winner: {_eq: true}
        },
        limit: 1,
        order_by: [{updated_at: desc_nulls_last}, {created_at: desc}]
      ) {
        id
        player_id
        player {
          user {
            email
            full_name
          }
        }
        claim_id
        created_at
        updated_at
      }
    }
  }
`;

export const buildListRaffleEntriesQuery = ({
  pagination,
  fieldSort,
  sortDirection,
  raffleId,
}: SortParams) => {
  const whereClause = [
    "deleted_at: {_is_null: true}",
    raffleId ? `reward_id: {_eq: "${raffleId}"}` : "",
  ]
    .filter(Boolean)
    .join(",\n            ");

  return {
    keyResult: "robot_motion_reward_raffle_entries",
    query: `
      query RaffleEntries {
        robot_motion_reward_raffle_entries(
          limit: 10,
          offset: ${pagination * 10},
          order_by: {${fieldSort}: ${sortDirection}},
          where: {
            ${whereClause}
          }
        ) {
          id
          player {
            user {
              email
              full_name
            }
          }
          player_id
          claim_id
          created_at
        }

        robot_motion_reward_raffle_entries_aggregate(
          where: {
            ${whereClause}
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

export const buildSearchRaffleEntriesQuery = ({
  pagination,
  fieldSort,
  sortDirection,
  raffleId,
}: SortParams) => {
  const baseFilters = [
    "deleted_at: {_is_null: true}",
    raffleId ? `reward_id: {_eq: "${raffleId}"}` : "",
  ]
    .filter(Boolean)
    .join(",\n              ");

  return {
    enable: true,
    keyResult: "robot_motion_reward_raffle_entries",
    query: `
      query SearchRaffleEntries {
        robot_motion_reward_raffle_entries(
          limit: 10,
          offset: ${pagination * 10},
          order_by: {${fieldSort}: ${sortDirection}},
          where: {
            _or: [
              {id: {_ilike: "%@value%"}},
              {player_id: {_ilike: "%@value%"}},
              {claim_id: {_ilike: "%@value%"}}
            ],
            ${baseFilters}
          }
        ) {
          id
          player_id
          claim_id
          created_at
        }

        robot_motion_reward_raffle_entries_aggregate(
          where: {
            _or: [
              {id: {_ilike: "%@value%"}},
              {player_id: {_ilike: "%@value%"}},
              {claim_id: {_ilike: "%@value%"}}
            ],
            ${baseFilters}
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

export const buildListRewardStockCodesQuery = ({
  pagination,
  fieldSort,
  sortDirection,
  status,
  type,
}: SortParams) => {
  const statusFilter = (() => {
    if (status === "available") {
      return "is_claimed: {_eq: false}";
    }
    if (status === "claimed") {
      return "is_claimed: {_eq: true}";
    }
    return "";
  })();

  const typeFilter = type ? `reward_catalog: {type: {_eq: "${type}"}}` : "";

  const whereClause = ["deleted_at: {_is_null: true}", statusFilter, typeFilter]
    .filter(Boolean)
    .join(",");

  return {
    keyResult: "robot_motion_reward_stock_codes",
    query: `
      query RewardStockCodes {
        robot_motion_reward_stock_codes(
          limit: 10,
          offset: ${pagination * 10},
          order_by: {${fieldSort}: ${sortDirection}},
          where: {${whereClause}}
        ) {
          id
          code_value
          is_claimed
          created_at
          reward_catalog {
            id
            name
            type
          }
          reward_claim {
            id
            user_id
            user {
              email
              full_name
            }
          }
        }

        robot_motion_reward_stock_codes_aggregate(
          where: {${whereClause}}
        ) {
          aggregate {
            count
          }
        }
      }
    `,
  };
};

export const buildSearchRewardStockCodesQuery = ({
  pagination,
  fieldSort,
  sortDirection,
  status,
  type,
}: SortParams) => {
  const statusFilter = (() => {
    if (status === "available") {
      return "is_claimed: {_eq: false}";
    }
    if (status === "claimed") {
      return "is_claimed: {_eq: true}";
    }
    return "";
  })();

  const typeFilter = type ? `reward_catalog: {type: {_eq: "${type}"}}` : "";

  const whereClause = ["deleted_at: {_is_null: true}", statusFilter, typeFilter]
    .filter(Boolean)
    .join(",");

  return {
    enable: true,
    keyResult: "robot_motion_reward_stock_codes",
    query: `
      query SearchRewardStockCodes {
        robot_motion_reward_stock_codes(
          limit: 10,
          offset: ${pagination * 10},
          order_by: {${fieldSort}: ${sortDirection}},
          where: {
            _or: [
              {code_value: {_ilike: "%@value%"}},
              {reward_catalog: {name: {_ilike: "%@value%"}}}
            ],
            ${whereClause}
          }
        ) {
          id
          code_value
          is_claimed
          created_at
          reward_catalog {
            id
            name
            type
          }
          reward_claim {
            id
            user_id
          }
        }

        robot_motion_reward_stock_codes_aggregate(
          where: {
            _or: [
              {code_value: {_ilike: "%@value%"}},
              {reward_catalog: {name: {_ilike: "%@value%"}}}
            ],
            ${whereClause}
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

export const buildListRafflesQuery = ({
  pagination,
  fieldSort,
  sortDirection,
  status,
}: SortParams) => {
  const nowIso = new Date().toISOString();
  const filters = [
    "deleted_at: {_is_null: true}",
    'type: {_eq: "raffle_entry"}',
  ];

  if (status === "active") {
    filters.push(
      `_or: [{end_date: {_is_null: true}}, {end_date: {_gt: "${nowIso}"}}]`
    );
  } else if (status === "ended") {
    filters.push(`end_date: {_lte: "${nowIso}"}`);
  }

  const whereClause = filters.join(",\n            ");

  return {
    keyResult: "robot_motion_reward_catalog",
    query: `
      query Raffles {
        robot_motion_reward_catalog(
          limit: 10,
          offset: ${pagination * 10},
          order_by: {${fieldSort}: ${sortDirection}},
          where: {
            ${whereClause}
          }
        ) {
          id
          name
          end_date
          is_winner_drawn
          reward_raffle_entries_aggregate(
            where: {deleted_at: {_is_null: true}}
          ) {
            aggregate {
              count
            }
          }
          reward_raffle_entries(
            where: {
              deleted_at: {_is_null: true},
              is_winner: {_eq: true}
            },
            limit: 1
          ) {
            id
            player_id
          }
        }

        robot_motion_reward_catalog_aggregate(
          where: {
            ${whereClause}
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

export const buildSearchRafflesQuery = ({
  pagination,
  fieldSort,
  sortDirection,
  status,
}: SortParams) => {
  const nowIso = new Date().toISOString();

  const statusFilter = (() => {
    if (status === "active") {
      return `_or: [{end_date: {_is_null: true}}, {end_date: {_gt: "${nowIso}"}}]`;
    }

    if (status === "ended") {
      return `end_date: {_lte: "${nowIso}"}`;
    }

    return "";
  })();

  return {
    enable: true,
    keyResult: "robot_motion_reward_catalog",
    query: `
      query SearchRaffles {
        robot_motion_reward_catalog(
          limit: 10,
          offset: ${pagination * 10},
          order_by: {${fieldSort}: ${sortDirection}},
          where: {
            _or: [
              {name: {_ilike: "%@value%"}},
              {description: {_ilike: "%@value%"}}
            ],
            deleted_at: {_is_null: true},
            type: {_eq: "raffle_entry"},
            ${statusFilter}
          }
        ) {
          id
          name
          end_date
          is_winner_drawn
          reward_raffle_entries_aggregate {
            aggregate {
              count
            }
          }
          reward_raffle_entries(where: {is_winner: {_eq: true}}, limit: 1) {
            id
            player_id
          }
        }

        robot_motion_reward_catalog_aggregate(
          where: {
            _or: [
              {name: {_ilike: "%@value%"}},
              {description: {_ilike: "%@value%"}}
            ],
            deleted_at: {_is_null: true},
            type: {_eq: "raffle_entry"},
            ${statusFilter}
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

export const buildCountRafflesByStatusQuery = (currentTimestamp: string) => `
  query CountRafflesByStatus {
    active: robot_motion_reward_catalog_aggregate(
      where: {
        deleted_at: {_is_null: true},
        type: {_eq: "raffle_entry"},
        _or: [
          {end_date: {_is_null: true}},
          {end_date: {_gt: "${currentTimestamp}"}}
        ]
      }
    ) {
      aggregate {
        count
      }
    }
    ended: robot_motion_reward_catalog_aggregate(
      where: {
        deleted_at: {_is_null: true},
        type: {_eq: "raffle_entry"},
        end_date: {_lte: "${currentTimestamp}"}
      }
    ) {
      aggregate {
        count
      }
    }
  }
`;

export const CountRewardStockCodesByStatusDocument = `
  query CountRewardStockCodesByStatus {
    total: robot_motion_reward_stock_codes_aggregate(where: {deleted_at: {_is_null: true}}) {
      aggregate {
        count
      }
    }
    available: robot_motion_reward_stock_codes_aggregate(where: {deleted_at: {_is_null: true}, is_claimed: {_eq: false}}) {
      aggregate {
        count
      }
    }
    claimed: robot_motion_reward_stock_codes_aggregate(where: {deleted_at: {_is_null: true}, is_claimed: {_eq: true}}) {
      aggregate {
        count
      }
    }
  }
`;

export const GetRewardOptionsDocument = `
  query GetRewardOptions {
    robot_motion_reward_catalog(
      where: {
        deleted_at: {_is_null: true},
        type: {_in: ["subscription", "gift_card"]}
      },
      order_by: {name: asc}
    ) {
      id
      name
      type
      is_active
    }
  }
`;

export const GetRewardStockCodeByIdDocument = `
  query GetRewardStockCodeById($id: uuid!) {
    robot_motion_reward_stock_codes(where: {id: {_eq: $id}}) {
      id
      reward_id
      code_value
      is_claimed
      claim_id
      created_at
      updated_at
      reward_catalog {
        id
        name
        type
      }
      reward_claim {
        id
        user_id
      }
    }
  }
`;

export const buildListPlayersQuery = ({
  pagination,
  fieldSort,
  sortDirection,
}: SortParams) => {
  return {
    keyResult: "robot_motion_players",
    query: `
      query Players {
        robot_motion_players(
          limit: 10,
          offset: ${pagination * 10},
          order_by: {${fieldSort}: ${sortDirection}},
          where: {deleted_at: {_is_null: true}}
        ) {
          id
          user_id
          user {
            full_name
            email
          }
          level
          current_streak
          pending_points
          available_points
          total_points
          created_at
          updated_at
        }

        robot_motion_players_aggregate(where: {deleted_at: {_is_null: true}}) {
          aggregate {
            count
          }
        }
      }
    `,
  };
};

export const buildSearchPlayersQuery = ({
  pagination,
  fieldSort,
  sortDirection,
}: SortParams) => {
  return {
    enable: true,
    keyResult: "robot_motion_players",
    query: `
      query SearchPlayers {
        robot_motion_players(
          limit: 10,
          offset: ${pagination * 10},
          order_by: {${fieldSort}: ${sortDirection}},
          where: {
            _or: [
              {id: {_ilike: "%@value%"}},
              {user_id: {_cast: {String: {_ilike: "%@value%"}}}},
              {level: {_cast: {String: {_ilike: "%@value%"}}}}
            ],
            deleted_at: {_is_null: true}
          }
        ) {
          id
          user_id
          user {
            full_name
            email
          }
          level
          current_streak
          pending_points
          available_points
          total_points
          created_at
          updated_at
        }

        robot_motion_players_aggregate(
          where: {
            _or: [
              {id: {_ilike: "%@value%"}},
              {user_id: {_cast: {String: {_ilike: "%@value%"}}}},
              {level: {_cast: {String: {_ilike: "%@value%"}}}}
            ],
            deleted_at: {_is_null: true}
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

export const buildListRewardsQuery = ({
  pagination,
  fieldSort,
  sortDirection,
  status,
}: SortParams) => {
  return {
    keyResult: "robot_motion_reward_catalog",
    query: `
      query Rewards {
        robot_motion_reward_catalog(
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
          name
          description
          cost_points
          stock
          type
          is_active
          created_at
          updated_at
        }

        robot_motion_reward_catalog_aggregate(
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

export const buildSearchRewardsQuery = ({
  pagination,
  fieldSort,
  sortDirection,
  status,
}: SortParams) => {
  return {
    enable: true,
    keyResult: "robot_motion_reward_catalog",
    query: `
      query SearchRewards {
        robot_motion_reward_catalog(
          limit: 10,
          offset: ${pagination * 10},
          order_by: {${fieldSort}: ${sortDirection}},
          where: {
            _or: [
              {name: {_ilike: "%@value%"}},
              {description: {_ilike: "%@value%"}}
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
          name
          description
          cost_points
          stock
          type
          is_active
          created_at
          updated_at
        }

        robot_motion_reward_catalog_aggregate(
          where: {
            _or: [
              {name: {_ilike: "%@value%"}},
              {description: {_ilike: "%@value%"}}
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

export const buildListMissionSubmissionsQuery = ({
  pagination,
  fieldSort,
  sortDirection,
  status,
  missionId,
}: SortParams) => {
  return {
    keyResult: "robot_motion_mission_submissions",
    query: `
      query MissionSubmissions {
        robot_motion_mission_submissions(
          limit: 10,
          offset: ${pagination * 10},
          order_by: {${fieldSort}: ${sortDirection}},
          where: {
            deleted_at: {_is_null: true}${
              status !== "all" && status ? `, status: {_eq: "${status}"}` : ""
            }
            ${missionId ? `, mission_id: {_eq: "${missionId}"}` : ""}
          }
        ) {
          id
          mission_id
          mission {
            title
          }
          user_id
          user {
            full_name
          }
          media_url
          status
          points_awarded
          processed_at
          created_at
        }

        robot_motion_mission_submissions_aggregate(
          where: {
            deleted_at: {_is_null: true}${
              status !== "all" && status ? `, status: {_eq: "${status}"}` : ""
            }
            ${missionId ? `, mission_id: {_eq: "${missionId}"}` : ""}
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

export const buildSearchMissionSubmissionsQuery = ({
  pagination,
  fieldSort,
  sortDirection,
  status,
  missionId,
}: SortParams) => {
  return {
    enable: true,
    keyResult: "robot_motion_mission_submissions",
    query: `
      query SearchMissionSubmissions {
        robot_motion_mission_submissions(
          limit: 10,
          offset: ${pagination * 10},
          order_by: {${fieldSort}: ${sortDirection}},
          where: {
            _or: [
              {id: {_ilike: "%@value%"}},
              {mission_id: {_ilike: "%@value%"}},
              {media_url: {_ilike: "%@value%"}}
            ],
            deleted_at: {_is_null: true}${
              status !== "all" && status ? `, status: {_eq: "${status}"}` : ""
            }
            ${missionId ? `, mission_id: {_eq: "${missionId}"}` : ""}
          }
        ) {
          id
          mission_id
          mission {
            title
          }
          user_id
          user {
            full_name
          }
          media_url
          status
          points_awarded
          processed_at
          created_at
        }

        robot_motion_mission_submissions_aggregate(
          where: {
            _or: [
              {id: {_ilike: "%@value%"}},
              {mission_id: {_ilike: "%@value%"}},
              {media_url: {_ilike: "%@value%"}}
            ],
            deleted_at: {_is_null: true}${
              status !== "all" && status ? `, status: {_eq: "${status}"}` : ""
            }
            ${missionId ? `, mission_id: {_eq: "${missionId}"}` : ""}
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

export const GetMissionOptionsDocument = `
  query GetMissionOptions {
    robot_motion_missions(
      where: {deleted_at: {_is_null: true}},
      order_by: {title: asc}
    ) {
      id
      title
    }
  }
`;

export const GetPlayerByIdDocument = `
  query GetPlayerById($id: uuid!) {
    robot_motion_players(
      where: {id: {_eq: $id}, deleted_at: {_is_null: true}}
    ) {
      id
      user_id
      level
      available_points
      total_points
      created_at
      updated_at
    }
  }
`;

export const CountRewardsByStatusDocument = `
  query CountRewardsByStatus {
    active_rewards: robot_motion_reward_catalog_aggregate(where: {is_active: {_eq: true}, deleted_at: {_is_null: true}}) {
      aggregate {
        count
      }
    }
    inactive_rewards: robot_motion_reward_catalog_aggregate(where: {is_active: {_eq: false}, deleted_at: {_is_null: true}}) {
      aggregate {
        count
      }
    }
  }
`;

export const GetRewardByIdDocument = `
  query GetRewardById($id: uuid!) {
    robot_motion_reward_catalog(
      where: {id: {_eq: $id}, deleted_at: {_is_null: true}}
    ) {
      id
      name
      description
      cost_points
      stock
      type
      is_active
      claim_limit_per_player
      start_date
      end_date
      image_url
      created_at
      updated_at
      reward_countries {
        country_code
      }
    }
  }
`;

export const CountPlayersDocument = `
  query CountPlayers {
    robot_motion_players_aggregate(where: {deleted_at: {_is_null: true}}) {
      aggregate {
        count
      }
    }
  }
`;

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

export const GetMissionSubmissionByIdDocument = `
  query GetMissionSubmissionById($id: uuid!) {
    robot_motion_mission_submissions(
      where: {id: {_eq: $id}, deleted_at: {_is_null: true}}
    ) {
      id
      mission_id
      mission {
        id
        title
        description
        reward_points
      }
      user_id
      user {
        full_name
      }
      media_url
      status
      points_awarded
      note
      created_at
      processed_at
      ai_evaluations(where: {deleted_at: {_is_null: true}}) {
        id
        provider
        verdict
        confidence
        result_json
        started_at
        finished_at
      }
    }
  }
`;

export const CountMissionSubmissionsByStatusDocument = `
  query CountMissionSubmissionsByStatus {
    all: robot_motion_mission_submissions_aggregate(where: {deleted_at: {_is_null: true}}) {
      aggregate {
        count
      }
    }
    submitted: robot_motion_mission_submissions_aggregate(where: {status: {_eq: ${MissionSubmissionStatus.Submitted}}, deleted_at: {_is_null: true}}) {
      aggregate {
        count
      }
    }
    processing: robot_motion_mission_submissions_aggregate(where: {status: {_eq: ${MissionSubmissionStatus.Processing}}, deleted_at: {_is_null: true}}) {
      aggregate {
        count
      }
    }
    approved: robot_motion_mission_submissions_aggregate(where: {status: {_eq: ${MissionSubmissionStatus.Approved}}, deleted_at: {_is_null: true}}) {
      aggregate {
        count
      }
    }
    rejected: robot_motion_mission_submissions_aggregate(where: {status: {_eq: ${MissionSubmissionStatus.Rejected}}, deleted_at: {_is_null: true}}) {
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
      mission_countries {
        country_code
      }
      mission_submissions_aggregate(where: {deleted_at: {_is_null: true}}) {
        aggregate {
          count
        }
      }
    }
  }
`;

export const GetCountriesDocument = `
  query GetCountries {
    robot_motion_countries(
      where: {is_active: {_eq: true}}
      order_by: {name: asc}
    ) {
      code
      name
    }
  }
`;
