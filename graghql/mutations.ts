export const DeleteMissionDocument = `
mutation DeleteMission($ids: [uuid!]) {
  delete_robot_motion_missions(where: { id: { _in: $ids } }) {
    affected_rows
  }
}
`;

export const DeleteRewardDocument = `
mutation DeleteReward($ids: [uuid!]) {
  delete_robot_motion_reward_catalog(where: { id: { _in: $ids } }) {
    affected_rows
  }
}
`;

export const DeleteRewardStockCodesDocument = `
mutation DeleteRewardStockCodes($ids: [uuid!]) {
  delete_robot_motion_reward_stock_codes(where: { id: { _in: $ids } }) {
    affected_rows
  }
}
`;

export const InsertMissionDocument = `
mutation InsertMission($object: robot_motion_missions_insert_input!) {
  insert_robot_motion_missions_one(object: $object) {
    id
  }
}
`;

export const InsertRewardDocument = `
mutation InsertReward($object: robot_motion_reward_catalog_insert_input!) {
  insert_robot_motion_reward_catalog_one(object: $object) {
    id
  }
}
`;

export const UpdateMissionDocument = `
mutation UpdateMission($object: robot_motion_missions_set_input!, $id: uuid!) {
  update_robot_motion_missions_by_pk(pk_columns: { id: $id }, _set: $object) {
    id
  }
}
`;

export const InsertMissionCountriesDocument = `
mutation InsertMissionCountries($objects: [robot_motion_mission_countries_insert_input!]!) {
  insert_robot_motion_mission_countries(objects: $objects) {
    affected_rows
  }
}
`;

export const DeleteMissionCountriesDocument = `
mutation DeleteMissionCountries($mission_id: uuid!) {
  delete_robot_motion_mission_countries(where: { mission_id: { _eq: $mission_id } }) {
    affected_rows
  }
}
`;

export const UpdateRewardDocument = `
mutation UpdateReward($object: robot_motion_reward_catalog_set_input!, $id: uuid!) {
  update_robot_motion_reward_catalog_by_pk(pk_columns: { id: $id }, _set: $object) {
    id
  }
}
`;

export const InsertRewardCountriesDocument = `
mutation InsertRewardCountries($objects: [robot_motion_reward_countries_insert_input!]!) {
  insert_robot_motion_reward_countries(objects: $objects) {
    affected_rows
  }
}
`;

export const DeleteRewardCountriesDocument = `
mutation DeleteRewardCountries($reward_id: uuid!) {
  delete_robot_motion_reward_countries(where: { reward_id: { _eq: $reward_id } }) {
    affected_rows
  }
}
`;

export const InsertRewardStockCodeDocument = `
mutation InsertRewardStockCode($object: robot_motion_reward_stock_codes_insert_input!) {
  insert_robot_motion_reward_stock_codes_one(object: $object) {
    id
  }
}
`;

export const UpdateRewardStockCodeDocument = `
mutation UpdateRewardStockCode($id: uuid!, $object: robot_motion_reward_stock_codes_set_input!) {
  update_robot_motion_reward_stock_codes_by_pk(pk_columns: { id: $id }, _set: $object) {
    id
  }
}
`;
