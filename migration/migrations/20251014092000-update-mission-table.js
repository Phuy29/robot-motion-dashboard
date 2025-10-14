"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const table = {
      tableName: "missions",
      schema: "robot_motion",
    };

    await queryInterface.addColumn(table, "frequency_type", {
      allowNull: false,
      type: Sequelize.STRING,
      defaultValue: "once",
      comment: "once, daily, weekly, monthly",
    });

    await queryInterface.addColumn(table, "start_date", {
      allowNull: false,
      type: Sequelize.DATEONLY,
      defaultValue: Sequelize.literal("CURRENT_DATE"),
      comment: "Ngày bắt đầu nhiệm vụ có hiệu lực",
    });

    await queryInterface.addColumn(table, "end_date", {
      allowNull: true,
      type: Sequelize.DATEONLY,
      comment: "Ngày kết thúc nhiệm vụ (nếu có)",
    });

    await queryInterface.addColumn(table, "reset_time", {
      allowNull: false,
      type: Sequelize.TIME,
      defaultValue: Sequelize.literal("'00:00:00'::time"),
      comment: "Thời điểm reset nhiệm vụ hàng kỳ",
    });
  },

  async down(queryInterface) {
    const table = {
      tableName: "missions",
      schema: "robot_motion",
    };

    await queryInterface.removeColumn(table, "reset_time");
    await queryInterface.removeColumn(table, "target_value");
    await queryInterface.removeColumn(table, "end_date");
    await queryInterface.removeColumn(table, "start_date");
    await queryInterface.removeColumn(table, "frequency_type");
  },
};
