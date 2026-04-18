const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const VerificationLog = sequelize.define('VerificationLog', {
    id: {
      type: DataTypes.CHAR(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    certificate_id: {
      type: DataTypes.CHAR(36),
      allowNull: false,
      references: { model: 'certificates', key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    verified_by: {
      type: DataTypes.CHAR(36),
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
      comment: 'User ID who triggered verification (null = public check)',
    },
    result: {
      type: DataTypes.ENUM('valid', 'invalid', 'suspicious'),
      allowNull: false,
    },
    method: {
      type: DataTypes.ENUM('certificate_id', 'file_upload'),
      allowNull: false,
    },
    match_details: {
      type: DataTypes.JSON,
      defaultValue: {},
      comment: 'Field-level comparison results',
    },
    ip_address: {
      type: DataTypes.STRING(45),
      allowNull: true,
    },
    checked_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: 'verification_logs',
    timestamps: false,
  });

  return VerificationLog;
};
