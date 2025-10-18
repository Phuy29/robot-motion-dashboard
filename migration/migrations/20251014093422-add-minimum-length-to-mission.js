"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const table = {
      tableName: "missions",
      schema: "robot_motion",
    };

    await queryInterface.addColumn(table, "minimum_length", {
      allowNull: false,
      type: Sequelize.INTEGER,
      defaultValue: 0,
      comment: "Minimum length of mission in seconds",
    });
  },

  async down(queryInterface) {
    const table = {
      tableName: "missions",
      schema: "robot_motion",
    };

    await queryInterface.removeColumn(table, "minimum_length");
  },
};
