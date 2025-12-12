const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');

// SQLite database instance
let db;

/**
 * Hàm khởi tạo cơ sở dữ liệu và tạo bảng.
 */
const initializeDB = async () => {
  try {
    db = await open({
      filename: './hospital.db',
      driver: sqlite3.Database,
    });

    // Create tables (Sửa lỗi AUTOINCREMENT -> chỉ còn INTEGER PRIMARY KEY)
    await db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        fullname TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        role TEXT NOT NULL DEFAULT 'nurse',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS patients (
        id INTEGER PRIMARY KEY,
        patient_code TEXT UNIQUE NOT NULL,
        fullname TEXT NOT NULL,
        date_of_birth DATE NOT NULL,
        gender TEXT NOT NULL,
        address TEXT,
        phone TEXT,
        email TEXT,
        identity_card TEXT,
        insurance_number TEXT,
        emergency_contact TEXT,
        emergency_phone TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS medical_records (
        id INTEGER PRIMARY KEY,
        record_code TEXT UNIQUE NOT NULL,
        patient_id INTEGER NOT NULL,
        doctor_id INTEGER NOT NULL DEFAULT 1,
        admission_date DATETIME NOT NULL,
        discharge_date DATETIME,
        diagnosis TEXT NOT NULL,
        symptoms TEXT,
        medical_history TEXT,
        treatment TEXT,
        prescription TEXT,
        status TEXT DEFAULT 'active',
        notes TEXT,
        created_by INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES patients(id),
        FOREIGN KEY (created_by) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS doctors (
        id INTEGER PRIMARY KEY,
        user_id INTEGER UNIQUE NOT NULL,
        specialization TEXT NOT NULL,
        license_number TEXT UNIQUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS medications (
        id INTEGER PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        unit TEXT,
        price REAL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS prescription_details (
        id INTEGER PRIMARY KEY,
        medical_record_id INTEGER NOT NULL,
        medication_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        dosage TEXT,
        frequency TEXT,
        duration TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (medical_record_id) REFERENCES medical_records(id),
        FOREIGN KEY (medication_id) REFERENCES medications(id)
      );

      -- Insert demo user (Mật khẩu: password)
      INSERT OR IGNORE INTO users (username, password, fullname, email, role)
      VALUES ('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Administrator', 'admin@hospital.com', 'admin');
    `);

    console.log('✅ SQLite database initialized and connected.');
    return db;
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    // Quan trọng: Ném lỗi để dừng ứng dụng nếu DB không kết nối được
    throw error; 
  }
};

/**
 * Hàm trả về đối tượng DB đã được khởi tạo.
 */
const getDB = () => {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDB first.');
  }
  return db;
};

module.exports = { initializeDB, getDB };