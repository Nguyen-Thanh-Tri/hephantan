const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { checkRole } = require('../middleware/auth');

router.get('/dashboard', reportController.getDashboardStats);
router.get('/patients', checkRole('admin', 'manager'), reportController.getPatientReport);
router.get('/medical-records', checkRole('admin', 'manager'), reportController.getMedicalRecordReport);
router.get('/export/:type', checkRole('admin', 'manager'), reportController.exportReport);

module.exports = router;