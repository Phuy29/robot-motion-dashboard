"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const table = {
      tableName: "mission_submissions",
      schema: "robot_motion",
    };

    await queryInterface.addColumn(table, "country_code", {
      type: Sequelize.CHAR(2),
      allowNull: true,
      references: {
        model: {
          tableName: "countries",
          schema: "robot_motion",
        },
        key: "code",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });

    await queryInterface.sequelize.query(
      "UPDATE robot_motion.mission_submissions AS ms SET country_code = p.country_code FROM robot_motion.players AS p WHERE ms.player_id = p.id"
    );

    await queryInterface.changeColumn(table, "country_code", {
      type: Sequelize.CHAR(2),
      allowNull: false,
      references: {
        model: {
          tableName: "countries",
          schema: "robot_motion",
        },
        key: "code",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });
  },

  async down(queryInterface) {
    const table = {
      tableName: "mission_submissions",
      schema: "robot_motion",
    };

    await queryInterface.removeColumn(table, "country_code");
  },
};
