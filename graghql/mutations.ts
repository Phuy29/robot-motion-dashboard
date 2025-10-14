export const DeleteMissionDocument = `
mutation DeleteMission($ids: [uuid!]) {
  delete_robot_motion_missions(where: { id: { _in: $ids } }) {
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

export const UpdateMissionDocument = `
mutation UpdateMission($object: robot_motion_missions_set_input!, $id: uuid!) {
  update_robot_motion_missions_by_pk(pk_columns: { id: $id }, _set: $object) {
    id
  }
}
`;
