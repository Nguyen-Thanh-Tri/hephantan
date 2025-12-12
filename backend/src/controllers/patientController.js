const { getDB } = require('../config/database');

exports.getAllPatients = async (req, res) => {
  try {
    const db = getDB();
    const { search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM patients';
    let countQuery = 'SELECT COUNT(*) as total FROM patients';
    const params = [];

    if (search) {
      query += ' WHERE fullname LIKE ? OR patient_code LIKE ? OR phone LIKE ?';
      countQuery += ' WHERE fullname LIKE ? OR patient_code LIKE ? OR phone LIKE ?';
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';

    const patients = await db.all(query, [...params, parseInt(limit), offset]);
    const countResult = await db.get(countQuery, params);

    res.json({
      patients,
      total: countResult.total,
      page: parseInt(page),
      totalPages: Math.ceil(countResult.total / limit)
    });
  } catch (error) {
    console.error('Get all patients error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.getPatientById = async (req, res) => {
  try {
    const db = getDB();
    const patients = await db.all(
      'SELECT * FROM patients WHERE id = ?',
      [req.params.id]
    );

    if (patients.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy bệnh nhân' });
    }

    res.json(patients[0]);
  } catch (error) {
    console.error('Get patient by id error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.createPatient = async (req, res) => {
  try {
    const db = getDB();
    const {
      patient_code, fullname, date_of_birth, gender, address,
      phone, email, identity_card, insurance_number,
      emergency_contact, emergency_phone
    } = req.body;

    // Kiểm tra patient_code đã tồn tại
    const existingPatients = await db.all(
      'SELECT id FROM patients WHERE patient_code = ?',
      [patient_code]
    );

    if (existingPatients.length > 0) {
      return res.status(400).json({ message: 'Mã bệnh nhân đã tồn tại' });
    }

    const result = await db.run(
      `INSERT INTO patients (patient_code, fullname, date_of_birth, gender, address, 
       phone, email, identity_card, insurance_number, emergency_contact, emergency_phone)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [patient_code, fullname, date_of_birth, gender, address, phone, email,
       identity_card, insurance_number, emergency_contact, emergency_phone]
    );

    res.status(201).json({
      message: 'Tạo bệnh nhân thành công',
      patientId: result.lastID
    });
  } catch (error) {
    console.error('Create patient error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.updatePatient = async (req, res) => {
  try {
    const db = getDB();
    const {
      fullname, date_of_birth, gender, address, phone, email,
      identity_card, insurance_number, emergency_contact, emergency_phone
    } = req.body;

    const result = await db.run(
      `UPDATE patients SET fullname = ?, date_of_birth = ?, gender = ?, 
       address = ?, phone = ?, email = ?, identity_card = ?, 
       insurance_number = ?, emergency_contact = ?, emergency_phone = ?
       WHERE id = ?`,
      [fullname, date_of_birth, gender, address, phone, email,
       identity_card, insurance_number, emergency_contact, emergency_phone, req.params.id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ message: 'Không tìm thấy bệnh nhân' });
    }

    res.json({ message: 'Cập nhật bệnh nhân thành công' });
  } catch (error) {
    console.error('Update patient error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.deletePatient = async (req, res) => {
  try {
    const db = getDB();
    const result = await db.run(
      'DELETE FROM patients WHERE id = ?',
      [req.params.id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ message: 'Không tìm thấy bệnh nhân' });
    }

    res.json({ message: 'Xóa bệnh nhân thành công' });
  } catch (error) {
    console.error('Delete patient error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};