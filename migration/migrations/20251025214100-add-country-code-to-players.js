"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const table = {
      tableName: "players",
      schema: "robot_motion",
    };

    await queryInterface.addColumn(table, "country_code", {
      type: Sequelize.CHAR(2),
      allowNull: true,
    });

    await queryInterface.sequelize.query(
      "INSERT INTO robot_motion.countries (code, name, is_active, created_at, updated_at) VALUES (:code, :name, true, NOW(), NOW()) ON CONFLICT (code) DO NOTHING",
      {
        replacements: {
          code: "VN",
          name: "Vietnam",
        },
      }
    );

    await queryInterface.sequelize.query(
      "UPDATE robot_motion.players SET country_code = :code WHERE country_code IS NULL",
      {
        replacements: {
          code: "VN",
        },
      }
    );

    await queryInterface.changeColumn(table, "country_code", {
      type: Sequelize.CHAR(2),
      allowNull: false,
    });

    await queryInterface.addConstraint(table, {
      type: "foreign key",
      name: "players_country_code_fkey",
      fields: ["country_code"],
      references: {
        table: {
          tableName: "countries",
          schema: "robot_motion",
        },
        field: "code",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    });
  },

  async down(queryInterface) {
    const table = {
      tableName: "players",
      schema: "robot_motion",
    };

    await queryInterface.removeConstraint(table, "players_country_code_fkey");
    await queryInterface.removeColumn(table, "country_code");
  },
};
