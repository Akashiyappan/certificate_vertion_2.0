const { Sequelize } = require('sequelize');
const dbConfig = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const config = dbConfig[env];

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  config
);

const User = require('./User')(sequelize);
const Certificate = require('./Certificate')(sequelize);
const VerificationLog = require('./VerificationLog')(sequelize);

// Associations
User.hasMany(Certificate, { foreignKey: 'user_id', as: 'certificates' });
Certificate.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Certificate.hasMany(VerificationLog, { foreignKey: 'certificate_id', as: 'verificationLogs' });
VerificationLog.belongsTo(Certificate, { foreignKey: 'certificate_id', as: 'certificate' });

module.exports = { sequelize, Sequelize, User, Certificate, VerificationLog };
