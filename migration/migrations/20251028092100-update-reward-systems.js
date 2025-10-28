"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      {
        tableName: "reward_stock_codes",
        schema: "robot_motion",
      },
      {
        id: {
          allowNull: false,
          primaryKey: true,
          type: Sequelize.UUID,
          defaultValue: Sequelize.literal("gen_random_uuid()"),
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
          onDelete: "CASCADE",
          onUpdate: "CASCADE",
        },
        code_value: {
          allowNull: false,
          type: Sequelize.STRING,
          unique: true,
        },
        is_claimed: {
          allowNull: false,
          type: Sequelize.BOOLEAN,
          defaultValue: false,
        },
        claim_id: {
          allowNull: true,
          type: Sequelize.UUID,
          references: {
            model: {
              tableName: "reward_claims",
              schema: "robot_motion",
            },
            key: "id",
          },
          onDelete: "SET NULL",
          onUpdate: "CASCADE",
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

    await queryInterface.createTable(
      {
        tableName: "reward_raffle_entries",
        schema: "robot_motion",
      },
      {
        id: {
          allowNull: false,
          primaryKey: true,
          type: Sequelize.UUID,
          defaultValue: Sequelize.literal("gen_random_uuid()"),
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
          onDelete: "CASCADE",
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
          onDelete: "CASCADE",
          onUpdate: "CASCADE",
        },
        claim_id: {
          allowNull: false,
          type: Sequelize.UUID,
          references: {
            model: {
              tableName: "reward_claims",
              schema: "robot_motion",
            },
            key: "id",
          },
          onDelete: "CASCADE",
          onUpdate: "CASCADE",
        },
        is_winner: {
          allowNull: false,
          type: Sequelize.BOOLEAN,
          defaultValue: false,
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

    await queryInterface.addColumn(
      {
        tableName: "reward_claims",
        schema: "robot_motion",
      },
      "player_id",
      {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: {
            tableName: "players",
            schema: "robot_motion",
          },
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      }
    );

    await queryInterface.addColumn(
      {
        tableName: "reward_claims",
        schema: "robot_motion",
      },
      "status",
      {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: "pending",
      }
    );

    await queryInterface.addColumn(
      {
        tableName: "reward_claims",
        schema: "robot_motion",
      },
      "fulfilled_at",
      {
        type: Sequelize.DATE,
        allowNull: true,
      }
    );

    await queryInterface.addColumn(
      {
        tableName: "reward_claims",
        schema: "robot_motion",
      },
      "fulfilled_value",
      {
        type: Sequelize.TEXT,
        allowNull: true,
      }
    );

    await queryInterface.changeColumn(
      {
        tableName: "reward_claims",
        schema: "robot_motion",
      },
      "player_id",
      {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: {
            tableName: "players",
            schema: "robot_motion",
          },
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      }
    );

    await queryInterface.addColumn(
      {
        tableName: "reward_catalog",
        schema: "robot_motion",
      },
      "is_winner_drawn",
      {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      }
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn(
      {
        tableName: "reward_catalog",
        schema: "robot_motion",
      },
      "is_winner_drawn"
    );

    await queryInterface.changeColumn(
      {
        tableName: "reward_claims",
        schema: "robot_motion",
      },
      "player_id",
      {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: {
            tableName: "players",
            schema: "robot_motion",
          },
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      }
    );

    await queryInterface.removeColumn(
      {
        tableName: "reward_claims",
        schema: "robot_motion",
      },
      "fulfilled_value"
    );

    await queryInterface.removeColumn(
      {
        tableName: "reward_claims",
        schema: "robot_motion",
      },
      "fulfilled_at"
    );

    await queryInterface.removeColumn(
      {
        tableName: "reward_claims",
        schema: "robot_motion",
      },
      "status"
    );

    await queryInterface.removeColumn(
      {
        tableName: "reward_claims",
        schema: "robot_motion",
      },
      "player_id"
    );

    await queryInterface.dropTable({
      tableName: "reward_raffle_entries",
      schema: "robot_motion",
    });

    await queryInterface.dropTable({
      tableName: "reward_stock_codes",
      schema: "robot_motion",
    });
  },
};
