'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('verification_logs', {
      id: {
        type: Sequelize.CHAR(36),
        primaryKey: true,
        allowNull: false,
      },
      certificate_id: {
        type: Sequelize.CHAR(36),
        allowNull: false,
        references: { model: 'certificates', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      verified_by: {
        type: Sequelize.CHAR(36),
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      result: {
        type: Sequelize.ENUM('valid', 'invalid', 'suspicious'),
        allowNull: false,
      },
      method: {
        type: Sequelize.ENUM('certificate_id', 'file_upload'),
        allowNull: false,
      },
      match_details: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: null,
      },
      ip_address: {
        type: Sequelize.STRING(45),
        allowNull: true,
      },
      checked_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('verification_logs', ['certificate_id'], { name: 'idx_logs_cert_id' });
    await queryInterface.addIndex('verification_logs', ['result'],         { name: 'idx_logs_result' });
    await queryInterface.addIndex('verification_logs', ['checked_at'],     { name: 'idx_logs_checked_at' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('verification_logs');
  },
};
