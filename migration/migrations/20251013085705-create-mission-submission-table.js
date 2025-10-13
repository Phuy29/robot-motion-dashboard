"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      {
        tableName: "mission_submissions",
        schema: "robot_motion",
      },
      {
        id: {
          allowNull: false,
          primaryKey: true,
          type: Sequelize.UUID,
          defaultValue: Sequelize.literal("gen_random_uuid()"),
        },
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
          onDelete: "SET NULL",
          onUpdate: "CASCADE",
        },
        player_id: {
          allowNull: false,
          type: Sequelize.UUID,
          references: {
            model: {
              tableName: "players",
              schema: "robot_motion",
            },
            key: "id",
          },
          onDelete: "SET NULL",
          onUpdate: "CASCADE",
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
        },
        media_url: {
          allowNull: false,
          type: Sequelize.STRING,
        },
        status: {
          allowNull: false,
          // submitted, processing, completed, failed
          type: Sequelize.STRING,
          defaultValue: "submitted",
        },
        points_awarded: {
          allowNull: true,
          type: Sequelize.INTEGER,
          defaultValue: 0,
        },
        processed_at: {
          allowNull: true,
          type: Sequelize.DATE,
        },
        note: {
          allowNull: true,
          type: Sequelize.TEXT,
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
    await queryInterface.dropTable({
      tableName: "mission_submissions",
      schema: "robot_motion",
    });
  },
};
