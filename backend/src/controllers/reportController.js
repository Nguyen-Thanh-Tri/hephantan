const { getDB } = require('../config/database');

exports.getDashboardStats = async (req, res) => {
  try {
    const db = getDB();

    // 1. Total patients
    console.log('Querying: total patients');
    const patientsCount = await db.get(
      'SELECT COUNT(*) as total FROM patients'
    );

    // 2. Active medical records
    console.log('Querying: active medical records');
    const activeMedicalRecords = await db.get(
      'SELECT COUNT(*) as total FROM medical_records WHERE status = "active"'
    );

    // 3. Total medical records this month
    console.log('Querying: monthly records');
    // Total medical records this month
const monthlyRecords = await db.get(
  "SELECT COUNT(*) as total FROM medical_records WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')"
);

    // 4. Total doctors
    console.log('Querying: total doctors');
    const doctorsCount = await db.get(
      'SELECT COUNT(*) as total FROM doctors'
    );

    console.log('All dashboard queries successful.');

    res.json({
      totalPatients: patientsCount.total,
      activeMedicalRecords: activeMedicalRecords.total,
      monthlyRecords: monthlyRecords.total,
      totalDoctors: doctorsCount.total
    });
  } catch (error) {
    console.error('❌ Get dashboard stats error:', error);
    // In ra thông báo lỗi chi tiết hơn từ DB
    res.status(500).json({ message: 'Lỗi server khi lấy thống kê dashboard', error: error.message });
  }
};

// ===============================================
// 2. Patient Report
// ===============================================
exports.getPatientReport = async (req, res) => {
  try {
    const db = getDB();
    const { startDate, endDate } = req.query;

    let query = `
      SELECT 
        date(created_at) as date,
        COUNT(*) as new_patients
      FROM patients
      WHERE 1=1
    `;
    const params = [];

    if (startDate) {
      query += ' AND created_at >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND created_at <= ?';
      params.push(endDate);
    }

    query += ' GROUP BY date(created_at) ORDER BY date';

    const records = await db.all(query, params);
    res.json(records);
  } catch (error) {
    console.error('Get patient report error:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy báo cáo bệnh nhân', error: error.message });
  }
};

// ===============================================
// 3. Medical Record Report
// ===============================================
exports.getMedicalRecordReport = async (req, res) => {
  try {
    const db = getDB();
    const { startDate, endDate } = req.query;

    let query = `
      SELECT 
        date(created_at) as date,
        COUNT(*) as total_records,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_records,
        SUM(CASE WHEN status = 'discharged' THEN 1 ELSE 0 END) as discharged_records
      FROM medical_records
      WHERE 1=1
    `;
    const params = [];

    if (startDate) {
      query += ' AND created_at >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND created_at <= ?';
      params.push(endDate);
    }

    query += ' GROUP BY date(created_at) ORDER BY date';

    const records = await db.all(query, params);
    res.json(records);
  } catch (error) {
    console.error('Get medical record report error:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy báo cáo bệnh án', error: error.message });
  }
};

// ===============================================
// 4. Export Report
// ===============================================
exports.exportReport = async (req, res) => {
  try {
    const db = getDB();
    
    // ⚠️ SỬA LỖI: Lấy 'type' từ req.params vì route là /export/:type
    const { type } = req.params; 

    if (type === 'patients') {
      const patients = await db.all('SELECT * FROM patients ORDER BY created_at DESC');
      
      // Logic tạo CSV cho patients
      const csvHeader = 'id,patient_code,fullname,date_of_birth,gender,address,phone,email,identity_card,insurance_number,emergency_contact,emergency_phone,created_at,updated_at\n';
      const csvBody = patients.map(p =>
        // Đảm bảo các trường chuỗi được bao quanh bởi dấu ngoặc kép để xử lý dấu phẩy trong dữ liệu
        `${p.id},"${p.patient_code}","${p.fullname}","${p.date_of_birth}","${p.gender}","${p.address || ''}","${p.phone || ''}","${p.email || ''}","${p.identity_card || ''}","${p.insurance_number || ''}","${p.emergency_contact || ''}","${p.emergency_phone || ''}"`
      ).join('\n');
      
      res.header('Content-Type', 'text/csv');
      res.attachment('patients.csv');
      res.send(csvHeader + csvBody);
    
    } else if (type === 'medical-records') {
      const records = await db.all(
        'SELECT mr.*, p.fullname as patient_name FROM medical_records mr JOIN patients p ON mr.patient_id = p.id ORDER BY mr.created_at DESC'
      );
      
      // Logic tạo CSV cho medical-records
      const csvHeader = 'id,record_code,patient_name,diagnosis,status,admission_date,discharge_date\n';
      const csvBody = records.map(r =>
        `${r.id},"${r.record_code}","${r.patient_name}","${r.diagnosis || ''}","${r.status}","${r.admission_date}","${r.discharge_date || ''}"`
      ).join('\n');

      res.header('Content-Type', 'text/csv');
      res.attachment('medical-records.csv');
      res.send(csvHeader + csvBody);

    } else {
      res.status(400).json({ message: 'Loại báo cáo không hợp lệ' });
    }
  } catch (error) {
    console.error('Export report error:', error);
    res.status(500).json({ message: 'Lỗi server khi xuất báo cáo', error: error.message });
  }
};
