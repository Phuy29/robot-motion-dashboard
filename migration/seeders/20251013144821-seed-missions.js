"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    const missions = [
      {
        id: "7a8e1c22-6c3f-4a8e-9c0e-3d2c6f19a3e1",
        title: "Chào mừng người chơi mới",
        description:
          "Hoàn thành hướng dẫn để nhận phần thưởng đầu tiên của bạn",
        is_active: true,
        is_spotlight: true,
        media_type: "video",
        priority: 1,
        reward_points: 100,
        created_at: now,
        updated_at: now,
      },
      {
        id: "f9b4d2c5-15e0-4f73-9d3b-77e8a8c51f4a",
        title: "Thử thách hàng ngày",
        description: "Đăng nhập hàng ngày để nhận điểm thưởng",
        is_active: true,
        is_spotlight: false,
        media_type: "image",
        priority: 2,
        reward_points: 50,
        created_at: now,
        updated_at: now,
      },
      {
        id: "2f7de4a1-8b0c-48f5-9a2b-6b7c13ed5b2d",
        title: "Vua tốc độ",
        description: "Hoàn thành nhiệm vụ trong vòng 24 giờ",
        is_active: true,
        is_spotlight: true,
        media_type: "video",
        priority: 3,
        reward_points: 200,
        created_at: now,
        updated_at: now,
      },
      {
        id: "91ce3a0a-7a69-4204-8f59-6b4cb70552e7",
        title: "Nhiệm vụ tháng 10",
        description: "Hoàn thành tất cả nhiệm vụ tháng 10",
        is_active: true,
        is_spotlight: true,
        media_type: "image",
        priority: 4,
        reward_points: 500,
        created_at: now,
        updated_at: now,
      },
      {
        id: "0b39ac75-c1a0-4f83-9707-4a4d39af93a2",
        title: "Thử thách đặc biệt",
        description:
          "Hoàn thành thử thách đặc biệt này để nhận phần thưởng lớn",
        is_active: false,
        is_spotlight: false,
        media_type: "video",
        priority: 5,
        reward_points: 1000,
        created_at: now,
        updated_at: now,
      },
    ];

    await queryInterface.bulkInsert(
      {
        tableName: "missions",
        schema: "robot_motion",
      },
      missions,
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete(
      {
        tableName: "missions",
        schema: "robot_motion",
      },
      null,
      {}
    );
  },
};
