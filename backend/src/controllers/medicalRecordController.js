const { getDB } = require('../config/database');

exports.getAllMedicalRecords = async (req, res) => {
  try {
    const db = getDB();
    const { patient_id, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT mr.*, p.fullname as patient_name, p.patient_code,
             u.fullname as doctor_name
      FROM medical_records mr
      JOIN patients p ON mr.patient_id = p.id
      JOIN doctors d ON mr.doctor_id = d.id
      JOIN users u ON d.user_id = u.id
      WHERE 1=1
    `;

    const params = [];

    if (patient_id) {
      query += ' AND mr.patient_id = ?';
      params.push(patient_id);
    }

    if (status) {
      query += ' AND mr.status = ?';
      params.push(status);
    }

    query += ' ORDER BY mr.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const records = await db.all(query, params);

    res.json({ records });
  } catch (error) {
    console.error('Get all medical records error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.getMedicalRecordById = async (req, res) => {
  try {
    const db = getDB();
    const records = await db.all(
      `SELECT mr.*, p.fullname as patient_name, p.patient_code, p.date_of_birth,
              p.gender, p.phone as patient_phone, p.address as patient_address,
              u.fullname as doctor_name, d.specialization,
              creator.fullname as created_by_name
       FROM medical_records mr
       JOIN patients p ON mr.patient_id = p.id
       JOIN doctors d ON mr.doctor_id = d.id
       JOIN users u ON d.user_id = u.id
       JOIN users creator ON mr.created_by = creator.id
       WHERE mr.id = ?`,
      [req.params.id]
    );

    if (records.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy bệnh án' });
    }

    // Get prescription details
    const prescriptions = await db.all(
      `SELECT pd.*, m.name as medication_name, m.unit, m.price
       FROM prescription_details pd
       JOIN medications m ON pd.medication_id = m.id
       WHERE pd.medical_record_id = ?`,
      [req.params.id]
    );

    res.json({
      record: records[0],
      prescriptions
    });
  } catch (error) {
    console.error('Get medical record by id error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.createMedicalRecord = async (req, res) => {
  try {
    const db = getDB();
    const {
      record_code, patient_id, doctor_id, admission_date,
      diagnosis, symptoms, medical_history, treatment,
      prescription, notes, prescriptions
    } = req.body;

    // Kiểm tra record_code đã tồn tại
    const existingRecords = await db.all(
      'SELECT id FROM medical_records WHERE record_code = ?',
      [record_code]
    );

    if (existingRecords.length > 0) {
      return res.status(400).json({ message: 'Mã bệnh án đã tồn tại' });
    }

    const result = await db.run(
      `INSERT INTO medical_records (record_code, patient_id, doctor_id, admission_date,
       diagnosis, symptoms, medical_history, treatment, prescription, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [record_code, patient_id, doctor_id, admission_date, diagnosis, symptoms,
       medical_history, treatment, prescription, notes, req.user.id]
    );

    const recordId = result.lastID;

    // Insert prescription details
    if (prescriptions && prescriptions.length > 0) {
      for (const item of prescriptions) {
        await db.run(
          `INSERT INTO prescription_details (medical_record_id, medication_id, 
           quantity, dosage, frequency, duration)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [recordId, item.medication_id, item.quantity, item.dosage, 
           item.frequency, item.duration]
        );
      }
    }

    res.status(201).json({
      message: 'Tạo bệnh án thành công',
      recordId
    });
  } catch (error) {
    console.error('Create medical record error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.updateMedicalRecord = async (req, res) => {
  try {
    const db = getDB();
    const {
      diagnosis, symptoms, medical_history, treatment,
      prescription, status, discharge_date, notes
    } = req.body;

    const result = await db.run(
      `UPDATE medical_records SET diagnosis = ?, symptoms = ?,
       medical_history = ?, treatment = ?, prescription = ?,
       status = ?, discharge_date = ?, notes = ?
       WHERE id = ?`,
      [diagnosis, symptoms, medical_history, treatment, prescription,
       status, discharge_date, notes, req.params.id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ message: 'Không tìm thấy bệnh án' });
    }

    res.json({ message: 'Cập nhật bệnh án thành công' });
  } catch (error) {
    console.error('Update medical record error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.deleteMedicalRecord = async (req, res) => {
  try {
    const db = getDB();
    const result = await db.run(
      'DELETE FROM medical_records WHERE id = ?',
      [req.params.id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ message: 'Không tìm thấy bệnh án' });
    }

    res.json({ message: 'Xóa bệnh án thành công' });
  } catch (error) {
    console.error('Delete medical record error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};
