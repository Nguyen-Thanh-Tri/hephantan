const express = require('express');
const router = express.Router();
const medicalRecordController = require('../controllers/medicalRecordController');
const { checkRole } = require('../middleware/auth');

router.get('/', medicalRecordController.getAllMedicalRecords);
router.get('/:id', medicalRecordController.getMedicalRecordById);
router.post('/', checkRole('admin', 'doctor'), medicalRecordController.createMedicalRecord);
router.put('/:id', checkRole('admin', 'doctor'), medicalRecordController.updateMedicalRecord);
router.delete('/:id', checkRole('admin', 'doctor'), medicalRecordController.deleteMedicalRecord);

module.exports = router;