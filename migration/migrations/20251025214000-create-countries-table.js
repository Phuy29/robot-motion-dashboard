"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      {
        tableName: "countries",
        schema: "robot_motion",
      },
      {
        code: {
          allowNull: false,
          primaryKey: true,
          type: Sequelize.CHAR(2),
        },
        name: {
          allowNull: false,
          type: Sequelize.STRING,
        },
        is_active: {
          allowNull: false,
          type: Sequelize.BOOLEAN,
          defaultValue: true,
        },
        created_at: {
          allowNull: false,
          type: Sequelize.DATE,
          defaultValue: Sequelize.fn("NOW"),
        },
        updated_at: {
          allowNull: true,
          type: Sequelize.DATE,
        },
      }
    );

  },

  async down(queryInterface) {
    await queryInterface.dropTable({
      tableName: "countries",
      schema: "robot_motion",
    });
  },
};
