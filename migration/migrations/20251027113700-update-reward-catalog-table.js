"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn(
      {
        tableName: "reward_catalog",
        schema: "robot_motion",
      },
      "claim_limit_per_player",
      {
        type: Sequelize.INTEGER,
        allowNull: true,
      }
    );

    await queryInterface.addColumn(
      {
        tableName: "reward_catalog",
        schema: "robot_motion",
      },
      "start_date",
      {
        type: Sequelize.DATE,
        allowNull: true,
      }
    );

    await queryInterface.addColumn(
      {
        tableName: "reward_catalog",
        schema: "robot_motion",
      },
      "end_date",
      {
        type: Sequelize.DATE,
        allowNull: true,
      }
    );

    await queryInterface.addColumn(
      {
        tableName: "reward_catalog",
        schema: "robot_motion",
      },
      "image_url",
      {
        type: Sequelize.STRING,
        allowNull: true,
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.removeColumn(
      {
        tableName: "reward_catalog",
        schema: "robot_motion",
      },
      "image_url"
    );

    await queryInterface.removeColumn(
      {
        tableName: "reward_catalog",
        schema: "robot_motion",
      },
      "end_date"
    );

    await queryInterface.removeColumn(
      {
        tableName: "reward_catalog",
        schema: "robot_motion",
      },
      "start_date"
    );

    await queryInterface.removeColumn(
      {
        tableName: "reward_catalog",
        schema: "robot_motion",
      },
      "claim_limit_per_player"
    );
  },
};
