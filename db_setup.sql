-- Create Database
CREATE DATABASE IF NOT EXISTS simrs_db;
USE simrs_db;

-- Users/Login Table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    nama_lengkap VARCHAR(200),
    nip VARCHAR(50),
    role VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Pasien (Patient) Table
CREATE TABLE IF NOT EXISTS pasien (
    id INT PRIMARY KEY AUTO_INCREMENT,
    created_by INT DEFAULT 1,
    noRM VARCHAR(50) UNIQUE NOT NULL,
    nama VARCHAR(200) NOT NULL,
    nik VARCHAR(20),
    tglLahir DATE,
    usia INT,
    jk VARCHAR(20),
    penjamin VARCHAR(100),
    klinik VARCHAR(200),
    pelayanan BOOLEAN DEFAULT FALSE,
    tensi VARCHAR(20),
    nadi INT,
    suhu DECIMAL(5,2),
    s TEXT,
    o TEXT,
    a VARCHAR(200),
    p TEXT,
    koding BOOLEAN DEFAULT FALSE,
    icdUtama VARCHAR(20),
    icdSekunder VARCHAR(50),
    rak VARCHAR(50),
    scanPDF BOOLEAN DEFAULT FALSE,
    lengkap BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX(noRM),
    INDEX(nama)
);

-- Audit Trail Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(100),
    module VARCHAR(100),
    details TEXT,
    ip_address VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX(created_at),
    INDEX(user_id)
);

-- Insert default admin user
INSERT INTO users (username, password, nama_lengkap, nip, role) 
VALUES ('admin', SHA2('admin123', 256), 'Administrator', 'ADM-001', 'admin');

-- Insert sample patient data
INSERT INTO pasien (created_by, noRM, nama, nik, tglLahir, usia, jk, penjamin, klinik, pelayanan, tensi, nadi, suhu, s, o, a, p, koding, icdUtama, icdSekunder, rak, scanPDF, lengkap) VALUES
(1,'RM-2026-001', 'Tn. Sukardi', '3174012345670001', '1980-05-12', 46, 'Laki-laki', 'JKN / BPJS Kesehatan', 'Klinik Penyakit Dalam (Digestive)', TRUE, '120/80', 80, 36.5, 'Nyeri hebat kanan bawah', 'Nyeri lepas (+)', 'Appendicitis Akut', 'Rencana Cito Operasi', TRUE, 'K35', '', 'RAK-A1', FALSE, TRUE),
(1,'RM-2026-002', 'Ny. Sumiati', '3174012345670002', '1996-11-23', 30, 'Perempuan', 'Umum / Mandiri', 'Klinik Penyakit Dalam (Digestive)', TRUE, '110/70', 84, 37.0, 'Lambung perih', 'Nyeri tekan ulu hati', 'Gastritis Kronis', 'Terapi Antasida syrup', TRUE, 'K29', '', 'RAK-A2', TRUE, TRUE),
(1,'RM-2026-003', 'An. Budi', '3174012345670003', '2016-01-15', 10, 'Laki-laki', 'JKN / BPJS Kesehatan', 'Klinik Anak', FALSE, '', 0, 0, '', '', '', '', FALSE, '', '', 'RAK-A3', FALSE, FALSE),
(1,'RM-2026-004', 'Nn. Citra', '3174012345670004', '2001-08-08', 25, 'Perempuan', 'Asuransi Swasta', 'Klinik Penyakit Dalam (Digestive)', FALSE, '', 0, 0, '', '', '', '', FALSE, '', '', 'RAK-A4', FALSE, FALSE),
(1,'RM-2026-005', 'Tn. Ahmad', '3174012345670005', '1971-03-30', 55, 'Laki-laki', 'Umum / Mandiri', 'Klinik Jantung', FALSE, '', 0, 0, '', '', '', '', FALSE, '', '', 'RAK-A5', FALSE, FALSE);
