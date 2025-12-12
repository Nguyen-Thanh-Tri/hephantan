CREATE DATABASE IF NOT EXISTS hospital_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hospital_db;

-- Bảng người dùng
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    fullname VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    role ENUM('admin', 'doctor', 'nurse', 'receptionist') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Bảng bệnh nhân
CREATE TABLE patients (
    id INT PRIMARY KEY AUTO_INCREMENT,
    patient_code VARCHAR(20) UNIQUE NOT NULL,
    fullname VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender ENUM('male', 'female', 'other') NOT NULL,
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(100),
    identity_card VARCHAR(20),
    insurance_number VARCHAR(20),
    emergency_contact VARCHAR(100),
    emergency_phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Bảng khoa
CREATE TABLE departments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bảng bác sĩ
CREATE TABLE doctors (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    department_id INT NOT NULL,
    specialization VARCHAR(100),
    license_number VARCHAR(50),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (department_id) REFERENCES departments(id)
);

-- Bảng bệnh án
CREATE TABLE medical_records (
    id INT PRIMARY KEY AUTO_INCREMENT,
    record_code VARCHAR(20) UNIQUE NOT NULL,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    admission_date DATETIME NOT NULL,
    discharge_date DATETIME,
    diagnosis TEXT NOT NULL,
    symptoms TEXT,
    medical_history TEXT,
    treatment TEXT,
    prescription TEXT,
    status ENUM('active', 'discharged', 'transferred') DEFAULT 'active',
    notes TEXT,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id),
    FOREIGN KEY (doctor_id) REFERENCES doctors(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Bảng thuốc
CREATE TABLE medications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    unit VARCHAR(20),
    price DECIMAL(10,2)
);

-- Bảng chi tiết đơn thuốc
CREATE TABLE prescription_details (
    id INT PRIMARY KEY AUTO_INCREMENT,
    medical_record_id INT NOT NULL,
    medication_id INT NOT NULL,
    quantity INT NOT NULL,
    dosage VARCHAR(100),
    frequency VARCHAR(100),
    duration VARCHAR(50),
    FOREIGN KEY (medical_record_id) REFERENCES medical_records(id),
    FOREIGN KEY (medication_id) REFERENCES medications(id)
);

-- Insert dữ liệu mẫu
INSERT INTO users (username, password, fullname, email, phone, role) VALUES
('admin', '$2b$10$rU8W2cqYxKGE5kJx8vGJweYBZPqVqVQKGNHhFqVqVQKGNHhFqVqVQ', 'Quản trị viên', 'admin@hospital.com', '0901234567', 'admin'),
('doctor1', '$2b$10$rU8W2cqYxKGE5kJx8vGJweYBZPqVqVQKGNHhFqVqVQKGNHhFqVqVQ', 'BS. Nguyễn Văn A', 'doctor1@hospital.com', '0912345678', 'doctor'),
('nurse1', '$2b$10$rU8W2cqYxKGE5kJx8vGJweYBZPqVqVQKGNHhFqVqVQKGNHhFqVqVQ', 'Y tá Trần Thị B', 'nurse1@hospital.com', '0923456789', 'nurse');

INSERT INTO departments (name, description) VALUES
('Khoa Nội', 'Khám và điều trị các bệnh nội khoa'),
('Khoa Ngoại', 'Khám và điều trị các bệnh ngoại khoa'),
('Khoa Nhi', 'Khám và điều trị cho trẻ em'),
('Khoa Sản', 'Khám và điều trị phụ khoa, sản khoa');

INSERT INTO doctors (user_id, department_id, specialization, license_number) VALUES
(2, 1, 'Tim mạch', 'BS-2024-001');

INSERT INTO medications (name, description, unit, price) VALUES
('Paracetamol 500mg', 'Thuốc hạ sốt, giảm đau', 'Viên', 2000),
('Amoxicillin 500mg', 'Kháng sinh', 'Viên', 5000),
('Vitamin C 1000mg', 'Bổ sung vitamin C', 'Viên', 3000);