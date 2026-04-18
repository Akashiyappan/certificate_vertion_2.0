const router = require('express').Router();
const {
  uploadCertificate,
  verifyCertificate,
  getAllCertificates,
  getMyCertificates,
  updateCertificateStatus,
  getCertificateById,
} = require('../controllers/certificateController');
const { authenticate } = require('../middlewares/auth');
const { requireRole } = require('../middlewares/roleCheck');
const { upload } = require('../middlewares/upload');
const { validate, updateStatusSchema } = require('../middlewares/validate');

// User routes
router.post('/upload', authenticate, upload.single('certificate'), uploadCertificate);
router.post('/verify', upload.single('certificate'), verifyCertificate); // Auth optional
router.get('/mine', authenticate, getMyCertificates);

// Admin routes — must be before /:id to avoid route shadowing
router.get('/all', authenticate, requireRole('admin'), getAllCertificates);
router.put('/status/:id', authenticate, requireRole('admin'), validate(updateStatusSchema), updateCertificateStatus);

router.get('/:id', authenticate, getCertificateById);

module.exports = router;
