"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const table = {
      tableName: "mission_submissions",
      schema: "robot_motion",
    };

    await queryInterface.addColumn(table, "period_id", {
      allowNull: true,
      type: Sequelize.UUID,
      references: {
        model: {
          tableName: "mission_periods",
          schema: "robot_motion",
        },
        key: "id",
      },
      onDelete: "SET NULL",
      onUpdate: "CASCADE",
    });
  },

  async down(queryInterface) {
    const table = {
      tableName: "mission_submissions",
      schema: "robot_motion",
    };

    await queryInterface.removeColumn(table, "period_id");
  },
};
