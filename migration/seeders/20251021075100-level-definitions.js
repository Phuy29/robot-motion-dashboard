"use strict";

/** @type {import('sequelize-cli').Seeder} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert(
      { tableName: "level_definitions", schema: "robot_motion" },
      [
        {
          level: 1,
          name: "Level 1",
          bonus_percentage: 0.05,
          min_days_to_level_up: 20,
          created_at: now,
          updated_at: now,
          deleted_at: null,
        },
        {
          level: 2,
          name: "Level 2",
          bonus_percentage: 0.1,
          min_days_to_level_up: 20,
          created_at: now,
          updated_at: now,
          deleted_at: null,
        },
        {
          level: 3,
          name: "Level 3",
          bonus_percentage: 0.15,
          min_days_to_level_up: 20,
          created_at: now,
          updated_at: now,
          deleted_at: null,
        },
      ],
      {}
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete(
      { tableName: "level_definitions", schema: "robot_motion" },
      {
        level: {
          [queryInterface.sequelize.Sequelize.Op.in]: [1, 2, 3],
        },
      }
    );
  },
};
