const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Certificate = sequelize.define('Certificate', {
    id: {
      type: DataTypes.CHAR(36),
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.CHAR(36),
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    file_url: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    cloudinary_public_id: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    certificate_id: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    institution: {
      type: DataTypes.STRING(300),
      allowNull: true,
    },
    course: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    issue_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    raw_ocr_text: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      defaultValue: 'pending',
      allowNull: false,
    },
    is_suspicious: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    fraud_flags: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    ocr_confidence: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
  }, {
    tableName: 'certificates',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  });

  return Certificate;
};
