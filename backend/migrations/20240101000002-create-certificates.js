'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('certificates', {
      id: {
        type: Sequelize.CHAR(36),
        primaryKey: true,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.CHAR(36),
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      file_url: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      cloudinary_public_id: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      certificate_id: {
        type: Sequelize.STRING(100),
        allowNull: true,
        unique: true,
      },
      name: {
        type: Sequelize.STRING(200),
        allowNull: true,
      },
      institution: {
        type: Sequelize.STRING(300),
        allowNull: true,
      },
      course: {
        type: Sequelize.STRING(200),
        allowNull: true,
      },
      issue_date: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },
      raw_ocr_text: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      ocr_confidence: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM('pending', 'approved', 'rejected'),
        allowNull: false,
        defaultValue: 'pending',
      },
      is_suspicious: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      fraud_flags: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: null,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('certificates', ['user_id'],        { name: 'idx_certs_user_id' });
    await queryInterface.addIndex('certificates', ['certificate_id'], { name: 'idx_certs_cert_id' });
    await queryInterface.addIndex('certificates', ['status'],         { name: 'idx_certs_status' });
    await queryInterface.addIndex('certificates', ['is_suspicious'],  { name: 'idx_certs_suspicious' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('certificates');
  },
};
