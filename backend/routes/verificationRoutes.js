const router = require('express').Router();
const { getAllLogs, getLogsByCertificate, getStats } = require('../controllers/verificationController');
const { authenticate } = require('../middlewares/auth');
const { requireRole } = require('../middlewares/roleCheck');

router.get('/logs', authenticate, requireRole('admin'), getAllLogs);
router.get('/logs/:certificateId', authenticate, requireRole('admin'), getLogsByCertificate);
router.get('/stats', authenticate, requireRole('admin'), getStats);

module.exports = router;
