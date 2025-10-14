"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      {
        tableName: "mission_periods",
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
          onDelete: "CASCADE",
          onUpdate: "CASCADE",
        },
        period_type: {
          allowNull: false,
          type: Sequelize.STRING,
          comment: "daily, weekly, monthly",
        },
        start_at: {
          allowNull: false,
          type: Sequelize.DATE,
        },
        end_at: {
          allowNull: false,
          type: Sequelize.DATE,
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
        deleted_at: {
          allowNull: true,
          type: Sequelize.DATE,
        },
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable({
      tableName: "mission_periods",
      schema: "robot_motion",
    });
  },
};
