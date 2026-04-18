const { VerificationLog, Certificate, User } = require('../models');

/**
 * GET /verification/logs  (admin)
 */
const getAllLogs = async (req, res) => {
  const { result, page = 1, limit = 20 } = req.query;
  const where = {};
  if (result) where.result = result;

  const offset = (parseInt(page) - 1) * parseInt(limit);

  const { count, rows } = await VerificationLog.findAndCountAll({
    where,
    include: [
      {
        model: Certificate,
        as: 'certificate',
        attributes: ['id', 'certificate_id', 'name', 'institution', 'status'],
        include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      },
    ],
    order: [['checked_at', 'DESC']],
    limit: parseInt(limit),
    offset,
  });

  res.json({
    success: true,
    data: {
      logs: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit),
      },
    },
  });
};

/**
 * GET /verification/logs/:certificateId
 */
const getLogsByCertificate = async (req, res) => {
  const { certificateId } = req.params;

  const logs = await VerificationLog.findAll({
    where: { certificate_id: certificateId },
    order: [['checked_at', 'DESC']],
  });

  res.json({ success: true, data: { logs } });
};

/**
 * GET /verification/stats  (admin)
 */
const getStats = async (req, res) => {
  const { Certificate: CertModel, VerificationLog: VLog } = require('../models');
  const { fn, col, literal } = require('sequelize');

  const [
    totalCerts,
    pendingCerts,
    approvedCerts,
    rejectedCerts,
    suspiciousCerts,
    totalLogs,
    validLogs,
    invalidLogs,
    suspiciousLogs,
  ] = await Promise.all([
    CertModel.count(),
    CertModel.count({ where: { status: 'pending' } }),
    CertModel.count({ where: { status: 'approved' } }),
    CertModel.count({ where: { status: 'rejected' } }),
    CertModel.count({ where: { is_suspicious: true } }),
    VLog.count(),
    VLog.count({ where: { result: 'valid' } }),
    VLog.count({ where: { result: 'invalid' } }),
    VLog.count({ where: { result: 'suspicious' } }),
  ]);

  res.json({
    success: true,
    data: {
      certificates: { total: totalCerts, pending: pendingCerts, approved: approvedCerts, rejected: rejectedCerts, suspicious: suspiciousCerts },
      verifications: { total: totalLogs, valid: validLogs, invalid: invalidLogs, suspicious: suspiciousLogs },
    },
  });
};

module.exports = { getAllLogs, getLogsByCertificate, getStats };
