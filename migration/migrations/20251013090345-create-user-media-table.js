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
        tableName: "user_media",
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
        file_type: {
          allowNull: false,
          type: Sequelize.STRING,
        },
        file_size: {
          allowNull: false,
          type: Sequelize.INTEGER,
        },
        duration: {
          allowNull: false,
          type: Sequelize.FLOAT,
        },
        storage_path: {
          allowNull: false,
          type: Sequelize.STRING,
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
      tableName: "user_media",
      schema: "robot_motion",
    });
  },
};
