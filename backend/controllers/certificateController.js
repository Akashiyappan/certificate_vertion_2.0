const { Certificate, User } = require('../models');
const { uploadToCloudinary } = require('../services/cloudinaryService');
const { extractText, parseExtractedText } = require('../services/ocrService');
const { detectFraud } = require('../services/fraudDetectionService');
const { Op } = require('sequelize');

/**
 * POST /certificate/upload
 * Upload a certificate file, run OCR, extract fields, run fraud checks.
 */
const uploadCertificate = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  const { buffer, mimetype, originalname } = req.file;

  // 1. Upload to Cloudinary
  const { url, publicId } = await uploadToCloudinary(buffer, mimetype);

  // 2. Run OCR
  const { text, confidence, method } = await extractText(buffer, mimetype);

  // 3. Parse structured fields
  const parsed = parseExtractedText(text);

  // 4. Fraud detection
  const certPayload = {
    ...parsed,
    ocr_confidence: confidence,
  };
  const { flags, is_suspicious } = await detectFraud(certPayload);

  // 5. Save certificate record
  const certificate = await Certificate.create({
    user_id: req.user.id,
    file_url: url,
    cloudinary_public_id: publicId,
    raw_ocr_text: text,
    ocr_confidence: confidence,
    ...parsed,
    is_suspicious,
    fraud_flags: flags,
    status: 'pending',
  });

  res.status(201).json({
    success: true,
    message: 'Certificate uploaded and processed',
    data: {
      certificate,
      ocr: { method, confidence, raw_text: text },
      fraud: { is_suspicious, flags },
    },
  });
};

/**
 * POST /certificate/verify
 * Verify by certificate_id (body) OR by re-uploading a file.
 */
const verifyCertificate = async (req, res) => {
  const { certificate_id } = req.body;

  if (!certificate_id && !req.file) {
    return res.status(400).json({
      success: false,
      message: 'Provide a certificate_id or upload a file for verification',
    });
  }

  let result, matchDetails, storedCert, method;

  if (certificate_id) {
    // Verify by ID
    method = 'certificate_id';
    storedCert = await Certificate.findOne({ where: { certificate_id } });

    if (!storedCert) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
        data: { result: 'invalid' },
      });
    }

    result = storedCert.is_suspicious ? 'suspicious' : 'valid';
    matchDetails = { certificate_id: { match: true, stored: certificate_id, extracted: certificate_id } };

    if (storedCert.status === 'rejected') {
      result = 'invalid';
    }
  } else {
    // Verify by file re-upload
    method = 'file_upload';
    const { buffer, mimetype } = req.file;
    const { text } = await extractText(buffer, mimetype);
    const extracted = parseExtractedText(text);

    if (extracted.certificate_id) {
      storedCert = await Certificate.findOne({ where: { certificate_id: extracted.certificate_id } });
    }

    if (!storedCert && extracted.name && extracted.institution) {
      storedCert = await Certificate.findOne({
        where: {
          name: { [Op.like]: `%${extracted.name}%` },
          institution: { [Op.like]: `%${extracted.institution}%` },
        },
      });
    }

    if (!storedCert) {
      return res.status(200).json({
        success: true,
        data: { result: 'invalid', reason: 'No matching certificate found in the system', extracted },
      });
    }

    const comparison = require('../services/fraudDetectionService').compareCertificates(storedCert, extracted);
    result = comparison.result;
    matchDetails = comparison.matchDetails;
  }

  // Log verification
  await require('../models').VerificationLog.create({
    certificate_id: storedCert.id,
    verified_by: req.user?.id || null,
    result,
    method,
    match_details: matchDetails,
    ip_address: req.ip,
  });

  res.json({
    success: true,
    data: {
      result,
      certificate: storedCert,
      match_details: matchDetails,
    },
  });
};

/**
 * GET /certificate/all  (admin)
 */
const getAllCertificates = async (req, res) => {
  const { status, is_suspicious, page = 1, limit = 20 } = req.query;
  const where = {};
  if (status) where.status = status;
  if (is_suspicious !== undefined) where.is_suspicious = is_suspicious === 'true';

  const offset = (parseInt(page) - 1) * parseInt(limit);

  const { count, rows } = await Certificate.findAndCountAll({
    where,
    include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
    order: [['created_at', 'DESC']],
    limit: parseInt(limit),
    offset,
  });

  res.json({
    success: true,
    data: {
      certificates: rows,
      pagination: { total: count, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(count / limit) },
    },
  });
};

/**
 * GET /certificate/mine  (user's own)
 */
const getMyCertificates = async (req, res) => {
  const certificates = await Certificate.findAll({
    where: { user_id: req.user.id },
    order: [['created_at', 'DESC']],
  });
  res.json({ success: true, data: { certificates } });
};

/**
 * PUT /certificate/status/:id  (admin)
 */
const updateCertificateStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const certificate = await Certificate.findByPk(id);
  if (!certificate) {
    return res.status(404).json({ success: false, message: 'Certificate not found' });
  }

  await certificate.update({ status });

  res.json({
    success: true,
    message: `Certificate status updated to ${status}`,
    data: { certificate },
  });
};

/**
 * GET /certificate/:id
 */
const getCertificateById = async (req, res) => {
  const cert = await Certificate.findByPk(req.params.id, {
    include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
  });
  if (!cert) return res.status(404).json({ success: false, message: 'Certificate not found' });
  res.json({ success: true, data: { certificate: cert } });
};

module.exports = {
  uploadCertificate,
  verifyCertificate,
  getAllCertificates,
  getMyCertificates,
  updateCertificateStatus,
  getCertificateById,
};
