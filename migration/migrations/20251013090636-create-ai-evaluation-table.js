"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */
    await queryInterface.createTable(
      {
        tableName: "ai_evaluations",
        schema: "robot_motion",
      },
      {
        id: {
          allowNull: false,
          primaryKey: true,
          type: Sequelize.UUID,
          defaultValue: Sequelize.literal("gen_random_uuid()"),
        },
        submission_id: {
          allowNull: false,
          type: Sequelize.UUID,
          references: {
            model: {
              tableName: "mission_submissions",
              schema: "robot_motion",
            },
            key: "id",
          },
          onDelete: "SET NULL",
          onUpdate: "CASCADE",
        },
        provider: {
          allowNull: false,
          type: Sequelize.STRING,
        },
        request_id: {
          allowNull: false,
          type: Sequelize.STRING,
        },
        result_json: {
          allowNull: false,
          type: Sequelize.JSON,
        },
        verdict: {
          allowNull: false,
          type: Sequelize.STRING,
        },
        confidence: {
          allowNull: false,
          type: Sequelize.TEXT,
        },
        started_at: {
          allowNull: false,
          type: Sequelize.DATE,
        },
        finished_at: {
          allowNull: true,
          type: Sequelize.DATE,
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
      tableName: "ai_evaluations",
      schema: "robot_motion",
    });
  },
};
