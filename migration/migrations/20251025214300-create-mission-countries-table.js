"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      {
        tableName: "mission_countries",
        schema: "robot_motion",
      },
      {
        mission_id: {
          allowNull: false,
          type: Sequelize.UUID,
          references: {
            model: {
              tableName: "missions",
              schema: "robot_motion",
            },
            key: "id",
          },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
        country_code: {
          allowNull: false,
          type: Sequelize.CHAR(2),
          references: {
            model: {
              tableName: "countries",
              schema: "robot_motion",
            },
            key: "code",
          },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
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

    await queryInterface.addConstraint(
      {
        tableName: "mission_countries",
        schema: "robot_motion",
      },
      {
        type: "primary key",
        name: "mission_countries_pkey",
        fields: ["mission_id", "country_code"],
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint(
      {
        tableName: "mission_countries",
        schema: "robot_motion",
      },
      "mission_countries_pkey"
    );

    await queryInterface.dropTable({
      tableName: "mission_countries",
      schema: "robot_motion",
    });
  },
};
