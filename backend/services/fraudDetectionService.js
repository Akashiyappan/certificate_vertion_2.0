const { Certificate } = require('../models');
const { Op } = require('sequelize');

const REQUIRED_FIELDS = ['name', 'institution', 'course', 'issue_date', 'certificate_id'];

/**
 * Run fraud detection rules against a certificate record.
 * Returns an array of flag strings and whether the record is suspicious.
 */
const detectFraud = async (certData, excludeId = null) => {
  const flags = [];

  // Rule 1: Missing required fields
  const missingFields = REQUIRED_FIELDS.filter((f) => !certData[f]);
  if (missingFields.length > 0) {
    flags.push(`Missing required fields: ${missingFields.join(', ')}`);
  }

  // Rule 2: Duplicate certificate_id (only if one was extracted)
  if (certData.certificate_id) {
    const whereClause = { certificate_id: certData.certificate_id };
    if (excludeId) whereClause.id = { [Op.ne]: excludeId };

    const duplicate = await Certificate.findOne({ where: whereClause });
    if (duplicate) {
      flags.push(`Duplicate certificate ID: ${certData.certificate_id}`);
    }
  }

  // Rule 3: Very low OCR confidence
  if (certData.ocr_confidence !== undefined && certData.ocr_confidence < 50) {
    flags.push(`Low OCR confidence: ${certData.ocr_confidence}%`);
  }

  // Rule 4: Implausible date (future date)
  if (certData.issue_date) {
    const issueDate = new Date(certData.issue_date);
    if (issueDate > new Date()) {
      flags.push('Issue date is in the future');
    }
    // Too far in the past (before 1900)
    if (issueDate.getFullYear() < 1900) {
      flags.push('Issue date is implausibly old (before 1900)');
    }
  }

  return {
    flags,
    is_suspicious: flags.length > 0,
  };
};

/**
 * Compare stored certificate fields against extracted fields during verification.
 * Returns a result: 'valid', 'invalid', or 'suspicious'
 */
const compareCertificates = (stored, extracted) => {
  const matchDetails = {};
  let matchCount = 0;
  let totalChecked = 0;

  const fieldsToCompare = ['name', 'institution', 'course', 'certificate_id'];

  for (const field of fieldsToCompare) {
    if (!stored[field] || !extracted[field]) continue;
    totalChecked++;
    const storedVal = stored[field].toLowerCase().trim();
    const extractedVal = extracted[field].toLowerCase().trim();
    const isMatch = storedVal === extractedVal || extractedVal.includes(storedVal) || storedVal.includes(extractedVal);
    matchDetails[field] = { stored: stored[field], extracted: extracted[field], match: isMatch };
    if (isMatch) matchCount++;
  }

  if (totalChecked === 0) {
    return { result: 'suspicious', matchDetails, reason: 'No comparable fields extracted' };
  }

  const matchRatio = matchCount / totalChecked;

  let result;
  if (matchRatio >= 0.75) result = 'valid';
  else if (matchRatio >= 0.4) result = 'suspicious';
  else result = 'invalid';

  return { result, matchDetails, matchRatio };
};

module.exports = { detectFraud, compareCertificates };
