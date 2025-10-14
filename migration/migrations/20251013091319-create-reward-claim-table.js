"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      {
        tableName: "reward_claims",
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
        },
        reward_id: {
          allowNull: false,
          type: Sequelize.UUID,
          references: {
            model: {
              tableName: "reward_catalog",
              schema: "robot_motion",
            },
            key: "id",
          },
          onDelete: "SET NULL",
          onUpdate: "CASCADE",
        },
        points_spent: {
          allowNull: false,
          type: Sequelize.INTEGER,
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
      tableName: "reward_claims",
      schema: "robot_motion",
    });
  },
};
