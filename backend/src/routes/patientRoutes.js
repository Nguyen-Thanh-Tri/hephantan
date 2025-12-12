const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const { checkRole } = require('../middleware/auth');

router.get('/', patientController.getAllPatients);
router.get('/:id', patientController.getPatientById);
router.post('/', checkRole('admin', 'doctor', 'nurse'), patientController.createPatient);
router.put('/:id', checkRole('admin', 'doctor', 'nurse'), patientController.updatePatient);
router.delete('/:id', checkRole('admin', 'doctor'), patientController.deletePatient);

module.exports = router;
