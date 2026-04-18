const Tesseract = require('tesseract.js');
const pdfParse = require('pdf-parse');

/**
 * Extract raw text from a file buffer using OCR (images) or pdf-parse (PDFs).
 * @param {Buffer} buffer
 * @param {string} mimetype
 * @returns {Promise<{text: string, confidence: number, method: string}>}
 */
const extractText = async (buffer, mimetype) => {
  if (mimetype === 'application/pdf') {
    try {
      const data = await pdfParse(buffer);
      const text = data.text || '';
      if (text.trim().length > 50) {
        return { text: text.trim(), confidence: 95, method: 'pdf-parse' };
      }
      // PDF is likely scanned — fall through to Tesseract
    } catch {
      // Continue to Tesseract
    }
  }

  // Tesseract OCR for images or scanned PDFs
  const { data } = await Tesseract.recognize(buffer, 'eng', {
    logger: () => {}, // suppress verbose logging
  });

  return {
    text: data.text.trim(),
    confidence: Math.round(data.confidence),
    method: 'tesseract-ocr',
  };
};

/**
 * Parse raw OCR text into structured certificate fields.
 * @param {string} text - Raw extracted text
 * @returns {Object} Structured certificate data
 */
const parseExtractedText = (text) => {
  const result = {
    name: null,
    institution: null,
    course: null,
    issue_date: null,
    certificate_id: null,
  };

  const normalized = text.replace(/\r\n/g, '\n').replace(/\s{2,}/g, ' ');

  // --- Name Extraction ---
  const namePatterns = [
    /(?:this is to certify that|certifies that|awarded to|presented to|conferred upon|name\s*[:\-])\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,4})/i,
    /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,4})$/m,
  ];
  for (const pattern of namePatterns) {
    const match = normalized.match(pattern);
    if (match) { result.name = match[1].trim(); break; }
  }

  // --- Institution Extraction ---
  const institutionPatterns = [
    /([A-Z][A-Za-z\s&']+(?:University|College|Institute|School|Academy|Polytechnic|Seminary)(?:\s+of\s+[A-Za-z\s]+)?)/,
    /(?:institution|university|college|institute)\s*[:\-]\s*([A-Za-z\s&']+)/i,
  ];
  for (const pattern of institutionPatterns) {
    const match = normalized.match(pattern);
    if (match) { result.institution = match[1].trim(); break; }
  }

  // --- Course Extraction ---
  const coursePatterns = [
    /(Doctor of Philosophy|Ph\.?D\.?|Master of [A-Za-z\s]+|Bachelor of [A-Za-z\s]+|Associate of [A-Za-z\s]+|Diploma in [A-Za-z\s]+|Certificate in [A-Za-z\s]+)/i,
    /(?:degree|qualification|course)\s*[:\-]\s*([A-Za-z\s]+)/i,
    /(?:has successfully completed|has earned|is conferred)\s+(?:the\s+)?([A-Za-z\s]+?)\s+(?:degree|program|course)/i,
  ];
  for (const pattern of coursePatterns) {
    const match = normalized.match(pattern);
    if (match) { result.course = match[1].trim(); break; }
  }

  // --- Date Extraction ---
  const datePatterns = [
    /(?:issued?|awarded?|date|dated?|conferred?)\s*[:\-]?\s*(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4})/i,
    /(?:issued?|awarded?|date|dated?|conferred?)\s*[:\-]?\s*(\d{4}[\/\-\.]\d{1,2}[\/\-\.]\d{1,2})/i,
    /(?:issued?|awarded?|date|dated?|conferred?)\s*[:\-]?\s*((?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{4})/i,
    /(?:issued?|awarded?|date|dated?|conferred?)\s*[:\-]?\s*(\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4})/i,
    // Standalone date formats
    /\b((?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{4})\b/i,
    /\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})\b/,
  ];
  for (const pattern of datePatterns) {
    const match = normalized.match(pattern);
    if (match) {
      result.issue_date = normalizeDate(match[1].trim());
      break;
    }
  }

  // --- Certificate ID Extraction ---
  const certIdPatterns = [
    /(?:certificate\s*(?:no|number|id|#)|cert\.?\s*(?:no|id|#)|serial\s*(?:no|number|id))\s*[:\-#]?\s*([A-Z0-9\-\/]{4,30})/i,
    /\b(CERT[A-Z0-9\-]{3,20})\b/i,
    /\b(UNIV[A-Z0-9\-]{3,20})\b/i,
    /\b([A-Z]{2,6}[\-\/]?\d{4,10})\b/,
  ];
  for (const pattern of certIdPatterns) {
    const match = normalized.match(pattern);
    if (match) { result.certificate_id = match[1].trim().toUpperCase(); break; }
  }

  return result;
};

/**
 * Normalize various date string formats to YYYY-MM-DD.
 */
const normalizeDate = (dateStr) => {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().split('T')[0];
  }
  // Try DD/MM/YYYY
  const dmyMatch = dateStr.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
  if (dmyMatch) {
    const [, d, m, y] = dmyMatch;
    const candidate = new Date(`${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`);
    if (!isNaN(candidate.getTime())) return candidate.toISOString().split('T')[0];
  }
  return null;
};

module.exports = { extractText, parseExtractedText };
