export const DeleteMissionDocument = `
mutation DeleteMission($ids: [Int!]) {
  delete_missions(where: { id: { _in: $ids } }) {
    affected_rows
  }
}
`;
