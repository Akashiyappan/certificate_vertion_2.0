const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const VerificationLog = sequelize.define('VerificationLog', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    certificate_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'certificates', key: 'id' },
    },
    verified_by: {
      type: DataTypes.UUID,
      allowNull: true,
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
