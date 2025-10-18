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

export const UpdateRewardDocument = `
mutation UpdateReward($object: robot_motion_reward_catalog_set_input!, $id: uuid!) {
  update_robot_motion_reward_catalog_by_pk(pk_columns: { id: $id }, _set: $object) {
    id
  }
}
`;
