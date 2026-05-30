/**
 * BOSEI SCHOOL MANAGEMENT ECOSYSTEM
 * MySQL Database Connection & Utility
 */
import mysql from 'mysql2/promise';
import 'dotenv/config';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '09065698862',
  database: process.env.DB_NAME || 'bosei_school_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+00:00'
});

/** Initialize database — create tables if they don't exist */
export async function initializeDatabase() {
  const schema = `
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(50) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role ENUM('parent','teacher','student','admin') NOT NULL,
      avatar VARCHAR(500),
      badge_text TEXT,
      associated_student_id VARCHAR(50),
      matched_teacher_id VARCHAR(50),
      phone VARCHAR(50),
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS students (
      id VARCHAR(50) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      class_id VARCHAR(50),
      roll_number VARCHAR(50),
      avatar VARCHAR(500),
      attendance_rate DECIMAL(5,2) DEFAULT 100.00,
      gpa DECIMAL(3,2) DEFAULT 0.00,
      date_of_birth DATE,
      gender VARCHAR(50),
      address TEXT,
      nationality VARCHAR(100),
      blood_group VARCHAR(20),
      religion VARCHAR(100),
      admission_date DATE,
      emergency_contact_name VARCHAR(255),
      emergency_contact_phone VARCHAR(50),
      medical_notes TEXT,
      parent_name VARCHAR(255),
      parent_email VARCHAR(255),
      parent_phone VARCHAR(50),
      login_email VARCHAR(255),
      login_password_plain VARCHAR(100),
      user_id VARCHAR(50),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS school_classes (
      id VARCHAR(50) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      grade VARCHAR(50),
      teacher_id VARCHAR(50),
      student_count INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS parent_teacher_matches (
      id INT AUTO_INCREMENT PRIMARY KEY,
      parent_id VARCHAR(50) NOT NULL,
      teacher_id VARCHAR(50) NOT NULL,
      student_id VARCHAR(50) NOT NULL,
      relationship VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY unique_match (parent_id, teacher_id, student_id)
    );

    CREATE TABLE IF NOT EXISTS attendance (
      id VARCHAR(50) PRIMARY KEY,
      student_id VARCHAR(50) NOT NULL,
      student_name VARCHAR(255) NOT NULL,
      date DATE NOT NULL,
      status ENUM('present','absent','late','excused') NOT NULL,
      remarks TEXT,
      notified_parent BOOLEAN DEFAULT FALSE,
      created_by VARCHAR(50),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS exams (
      id VARCHAR(50) PRIMARY KEY,
      student_id VARCHAR(50) NOT NULL,
      subject VARCHAR(255) NOT NULL,
      exam_name VARCHAR(500) NOT NULL,
      score DECIMAL(5,2) NOT NULL,
      max_score DECIMAL(5,2) DEFAULT 100,
      exam_date DATE NOT NULL,
      class_average DECIMAL(5,2) DEFAULT 0.00,
      grade VARCHAR(10),
      feedback TEXT,
      teacher_id VARCHAR(50),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS assignments (
      id VARCHAR(50) PRIMARY KEY,
      title VARCHAR(500) NOT NULL,
      subject VARCHAR(255) NOT NULL,
      class_group VARCHAR(100) NOT NULL,
      description TEXT NOT NULL,
      due_date DATE NOT NULL,
      total_points DECIMAL(5,2) NOT NULL,
      status ENUM('pending','submitted','graded') DEFAULT 'pending',
      created_by VARCHAR(50),
      student_submission VARCHAR(500),
      submission_date DATE,
      student_score DECIMAL(5,2),
      teacher_feedback TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS chat_threads (
      id VARCHAR(50) PRIMARY KEY,
      participant_1_id VARCHAR(50) NOT NULL,
      participant_2_id VARCHAR(50) NOT NULL,
      participant_1_name VARCHAR(255),
      participant_2_name VARCHAR(255),
      participant_1_role VARCHAR(20),
      participant_2_role VARCHAR(20),
      participant_1_avatar VARCHAR(500),
      participant_2_avatar VARCHAR(500),
      subject VARCHAR(500),
      student_id VARCHAR(50),
      last_message TEXT,
      last_timestamp DATETIME,
      unread_count INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS messages (
      id VARCHAR(50) PRIMARY KEY,
      thread_id VARCHAR(50) NOT NULL,
      sender_id VARCHAR(50) NOT NULL,
      sender_name VARCHAR(255) NOT NULL,
      sender_role VARCHAR(20) NOT NULL,
      sender_avatar VARCHAR(500),
      receiver_id VARCHAR(50) NOT NULL,
      content TEXT NOT NULL,
      is_read BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id VARCHAR(50) PRIMARY KEY,
      title VARCHAR(500) NOT NULL,
      content TEXT NOT NULL,
      author VARCHAR(255) NOT NULL,
      author_id VARCHAR(50),
      category ENUM('General','Emergency','Event','Academic','Exam') DEFAULT 'General',
      priority ENUM('low','medium','high') DEFAULT 'medium',
      target_audience VARCHAR(200) DEFAULT 'all',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id VARCHAR(50) PRIMARY KEY,
      target_user_id VARCHAR(50),
      target_role VARCHAR(50),
      title VARCHAR(500) NOT NULL,
      message TEXT NOT NULL,
      type ENUM('alert','message','attendance','grade','fee','announcement') DEFAULT 'alert',
      is_read BOOLEAN DEFAULT FALSE,
      related_type VARCHAR(50),
      related_id VARCHAR(50),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS timetable_slots (
      id VARCHAR(50) PRIMARY KEY,
      day_of_week ENUM('Monday','Tuesday','Wednesday','Thursday','Friday') NOT NULL,
      start_time TIME NOT NULL,
      end_time TIME NOT NULL,
      subject VARCHAR(255) NOT NULL,
      teacher_id VARCHAR(50),
      teacher_name VARCHAR(255),
      room VARCHAR(100),
      class_id VARCHAR(50),
      class_name VARCHAR(100) NOT NULL,
      created_by VARCHAR(50),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  try {
    await pool.query('CREATE DATABASE IF NOT EXISTS bosei_school_db');
    await pool.query('USE bosei_school_db');
    const statements = schema.split(';').filter(s => s.trim().length > 0);
    for (const stmt of statements) {
      try { await pool.query(stmt.trim()); } catch (_) {}
    }
    await migrateExistingSchema();
    console.log('✅ Database tables verified / created.');
    await seedDefaults();
  } catch (err) {
    console.error('❌ Database initialization error:', err.message);
  }
}

/** Add missing columns to existing tables */
async function migrateExistingSchema() {
  const migrations = [
    `ALTER TABLE chat_threads ADD COLUMN participant_1_name VARCHAR(255) NULL`,
    `ALTER TABLE chat_threads ADD COLUMN participant_2_name VARCHAR(255) NULL`,
    `ALTER TABLE chat_threads ADD COLUMN participant_1_role VARCHAR(20) NULL`,
    `ALTER TABLE chat_threads ADD COLUMN participant_2_role VARCHAR(20) NULL`,
    `ALTER TABLE chat_threads ADD COLUMN participant_1_avatar VARCHAR(500) NULL`,
    `ALTER TABLE chat_threads ADD COLUMN participant_2_avatar VARCHAR(500) NULL`,
    `ALTER TABLE chat_threads ADD COLUMN last_message TEXT NULL`,
    `ALTER TABLE chat_threads ADD COLUMN last_timestamp DATETIME NULL`,
    `ALTER TABLE chat_threads ADD COLUMN unread_count INT DEFAULT 0`,
    `ALTER TABLE assignments ADD COLUMN student_submission VARCHAR(500) NULL`,
    `ALTER TABLE assignments ADD COLUMN submission_date DATE NULL`,
    `ALTER TABLE assignments ADD COLUMN student_score DECIMAL(5,2) NULL`,
    `ALTER TABLE assignments ADD COLUMN teacher_feedback TEXT NULL`,
    `ALTER TABLE students ADD COLUMN class_id VARCHAR(50) NULL`,
    `ALTER TABLE students ADD COLUMN date_of_birth DATE NULL`,
    `ALTER TABLE students ADD COLUMN gender VARCHAR(50) NULL`,
    `ALTER TABLE students ADD COLUMN address TEXT NULL`,
    `ALTER TABLE students ADD COLUMN nationality VARCHAR(100) NULL`,
    `ALTER TABLE students ADD COLUMN blood_group VARCHAR(20) NULL`,
    `ALTER TABLE students ADD COLUMN religion VARCHAR(100) NULL`,
    `ALTER TABLE students ADD COLUMN admission_date DATE NULL`,
    `ALTER TABLE students ADD COLUMN emergency_contact_name VARCHAR(255) NULL`,
    `ALTER TABLE students ADD COLUMN emergency_contact_phone VARCHAR(50) NULL`,
    `ALTER TABLE students ADD COLUMN medical_notes TEXT NULL`,
    `ALTER TABLE students ADD COLUMN login_email VARCHAR(255) NULL`,
    `ALTER TABLE students ADD COLUMN login_password_plain VARCHAR(100) NULL`,
    `ALTER TABLE students ADD COLUMN user_id VARCHAR(50) NULL`,
    `ALTER TABLE timetable_slots ADD COLUMN teacher_id VARCHAR(50) NULL`,
    `ALTER TABLE timetable_slots ADD COLUMN teacher_name VARCHAR(255) NULL`,
    `ALTER TABLE timetable_slots ADD COLUMN class_id VARCHAR(50) NULL`,
    `ALTER TABLE timetable_slots ADD COLUMN class_name VARCHAR(100) NULL`,
    `ALTER TABLE timetable_slots ADD COLUMN created_by VARCHAR(50) NULL`,
    `ALTER TABLE timetable_slots MODIFY COLUMN teacher VARCHAR(255) NULL`,
    `ALTER TABLE timetable_slots MODIFY COLUMN class_group VARCHAR(100) NULL`,
    `ALTER TABLE school_classes ADD COLUMN grade VARCHAR(50) NULL`,
    `ALTER TABLE students MODIFY COLUMN grade VARCHAR(50) NULL`,
    `ALTER TABLE students MODIFY COLUMN roll_number VARCHAR(50) NULL`,
    `ALTER TABLE assignments ADD COLUMN student_submission_original VARCHAR(500) NULL`,
  ];
  for (const migration of migrations) {
    try { await pool.query(migration); } catch (err) {
      if (err?.code !== 'ER_DUP_FIELDNAME' && err?.code !== 'ER_CANT_DROP_FIELD_OR_KEY') {
        console.warn(`⚠️ Migration skipped: ${err.message}`);
      }
    }
  }
}

/** Seed only admin account — no demo student or dummy data */
async function seedDefaults() {
  const bcrypt = (await import('bcryptjs')).default;

  const adminHash = await bcrypt.hash('admin123', 10);
  try {
    await pool.execute(
      `INSERT INTO users (id, name, email, password, role, badge_text)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE password = VALUES(password)`,
      ['usr_admin_1', 'Administrator', 'admin@boseischools.edu', adminHash, 'admin', 'School Administrator']
    );
  } catch (_) {}

  console.log('✅ Admin account ensured.');
}

export { pool };
