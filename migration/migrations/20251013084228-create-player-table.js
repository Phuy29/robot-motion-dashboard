"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      "CREATE SCHEMA IF NOT EXISTS robot_motion;"
    );

    await queryInterface.createTable(
      {
        tableName: "players",
        schema: "robot_motion",
      },
      {
        id: {
          allowNull: false,
          primaryKey: true,
          type: Sequelize.UUID,
          defaultValue: Sequelize.literal("gen_random_uuid()"),
        },
        user_id: {
          allowNull: false,
          type: Sequelize.INTEGER,
          references: {
            model: {
              tableName: "users",
              schema: "public",
            },
            key: "id",
          },
          onDelete: "SET NULL",
          onUpdate: "CASCADE",
          unique: true,
        },
        level: {
          allowNull: false,
          type: Sequelize.INTEGER,
          defaultValue: 1,
        },
        available_points: {
          allowNull: false,
          type: Sequelize.INTEGER,
          defaultValue: 0,
        },
        total_points: {
          allowNull: false,
          type: Sequelize.INTEGER,
          defaultValue: 0,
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
        deleted_at: {
          type: Sequelize.DATE,
          allowNull: true,
        },
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query("DROP SCHEMA IF EXISTS robot_motion;");
    await queryInterface.dropTable({
      tableName: "players",
      schema: "robot_motion",
    });
  },
};
