"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn(
      {
        tableName: "players",
        schema: "robot_motion",
      },
      "pending_points",
      {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      }
    );

    await queryInterface.addColumn(
      {
        tableName: "players",
        schema: "robot_motion",
      },
      "current_streak",
      {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      }
    );

    await queryInterface.addColumn(
      {
        tableName: "players",
        schema: "robot_motion",
      },
      "last_submission_date",
      {
        type: Sequelize.DATEONLY,
        allowNull: true,
      }
    );

    await queryInterface.createTable(
      {
        tableName: "player_monthly_activity",
        schema: "robot_motion",
      },
      {
        id: {
          allowNull: false,
          primaryKey: true,
          type: Sequelize.UUID,
          defaultValue: Sequelize.literal("gen_random_uuid()"),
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
          onDelete: "CASCADE",
          onUpdate: "CASCADE",
        },
        activity_date: {
          allowNull: false,
          type: Sequelize.DATEONLY,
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
        tableName: "player_monthly_activity",
        schema: "robot_motion",
      },
      {
        fields: ["player_id", "activity_date"],
        type: "unique",
        name: "player_monthly_activity_player_id_activity_date_key",
      }
    );

    await queryInterface.createTable(
      {
        tableName: "level_definitions",
        schema: "robot_motion",
      },
      {
        level: {
          allowNull: false,
          primaryKey: true,
          type: Sequelize.INTEGER,
        },
        name: {
          allowNull: false,
          type: Sequelize.STRING,
        },
        bonus_percentage: {
          allowNull: false,
          type: Sequelize.DECIMAL(5, 2),
        },
        min_days_to_level_up: {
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
          allowNull: true,
          type: Sequelize.DATE,
        },
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable({
      tableName: "level_definitions",
      schema: "robot_motion",
    });

    await queryInterface.removeConstraint(
      {
        tableName: "player_monthly_activity",
        schema: "robot_motion",
      },
      "player_monthly_activity_player_id_activity_date_key"
    );

    await queryInterface.dropTable({
      tableName: "player_monthly_activity",
      schema: "robot_motion",
    });

    await queryInterface.removeColumn(
      {
        tableName: "players",
        schema: "robot_motion",
      },
      "last_submission_date"
    );

    await queryInterface.removeColumn(
      {
        tableName: "players",
        schema: "robot_motion",
      },
      "current_streak"
    );

    await queryInterface.removeColumn(
      {
        tableName: "players",
        schema: "robot_motion",
      },
      "pending_points"
    );
  },
};
