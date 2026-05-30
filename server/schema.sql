-- =============================================
-- BOSEI SCHOOL MANAGEMENT ECOSYSTEM
-- MySQL Database Schema
-- =============================================

CREATE DATABASE IF NOT EXISTS bosei_school_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bosei_school_db;

-- Users table (Teachers, Parents, Admins)
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('parent', 'teacher', 'student', 'admin') NOT NULL,
    avatar VARCHAR(500) DEFAULT NULL,
    badge_text TEXT DEFAULT NULL,
    associated_student_id VARCHAR(50) DEFAULT NULL,
    matched_teacher_id VARCHAR(50) DEFAULT NULL,
    phone VARCHAR(50) DEFAULT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_role (role),
    INDEX idx_email (email)
);

-- Students table
CREATE TABLE students (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    grade VARCHAR(50) NOT NULL,
    roll_number VARCHAR(50) NOT NULL,
    avatar VARCHAR(500) DEFAULT NULL,
    attendance_rate DECIMAL(5,2) DEFAULT 0.00,
    gpa DECIMAL(3,2) DEFAULT 0.00,
    parent_name VARCHAR(255) DEFAULT NULL,
    parent_email VARCHAR(255) DEFAULT NULL,
    parent_phone VARCHAR(50) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_grade (grade)
);

-- School Classes
CREATE TABLE school_classes (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    grade VARCHAR(50) NOT NULL,
    teacher_id VARCHAR(50) DEFAULT NULL,
    student_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Parent-Teacher Matches
CREATE TABLE parent_teacher_matches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    parent_id VARCHAR(50) NOT NULL,
    teacher_id VARCHAR(50) NOT NULL,
    student_id VARCHAR(50) NOT NULL,
    relationship VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    UNIQUE KEY unique_match (parent_id, teacher_id, student_id)
);

-- Attendance Records
CREATE TABLE attendance (
    id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    student_name VARCHAR(255) NOT NULL,
    date DATE NOT NULL,
    status ENUM('present', 'absent', 'late', 'excused') NOT NULL,
    remarks TEXT DEFAULT NULL,
    notified_parent BOOLEAN DEFAULT FALSE,
    created_by VARCHAR(50) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_student_date (student_id, date),
    INDEX idx_date_status (date, status)
);

-- Exam Results
CREATE TABLE exams (
    id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    exam_name VARCHAR(500) NOT NULL,
    score DECIMAL(5,2) NOT NULL,
    max_score DECIMAL(5,2) NOT NULL DEFAULT 100,
    exam_date DATE NOT NULL,
    class_average DECIMAL(5,2) DEFAULT 0.00,
    grade VARCHAR(10) DEFAULT NULL,
    feedback TEXT DEFAULT NULL,
    teacher_id VARCHAR(50) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_student (student_id),
    INDEX idx_subject (subject)
);

-- Assignments
CREATE TABLE assignments (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    class_group VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    due_date DATE NOT NULL,
    total_points DECIMAL(5,2) NOT NULL,
    status ENUM('pending', 'submitted', 'graded') DEFAULT 'pending',
    created_by VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

-- Assignment Submissions
CREATE TABLE assignment_submissions (
    id VARCHAR(50) PRIMARY KEY,
    assignment_id VARCHAR(50) NOT NULL,
    student_id VARCHAR(50) NOT NULL,
    submission_file VARCHAR(500) DEFAULT NULL,
    submission_date DATE DEFAULT NULL,
    score DECIMAL(5,2) DEFAULT NULL,
    teacher_feedback TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    INDEX idx_assignment (assignment_id)
);

-- Messages / Chat
CREATE TABLE messages (
    id VARCHAR(50) PRIMARY KEY,
    thread_id VARCHAR(50) NOT NULL,
    sender_id VARCHAR(50) NOT NULL,
    sender_name VARCHAR(255) NOT NULL,
    sender_role VARCHAR(20) NOT NULL,
    sender_avatar VARCHAR(500) DEFAULT NULL,
    receiver_id VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_thread (thread_id),
    INDEX idx_receiver (receiver_id, is_read)
);

-- Chat Threads
CREATE TABLE chat_threads (
    id VARCHAR(50) PRIMARY KEY,
    participant_1_id VARCHAR(50) NOT NULL,
    participant_2_id VARCHAR(50) NOT NULL,
    subject VARCHAR(500) DEFAULT NULL,
    student_id VARCHAR(50) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (participant_1_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (participant_2_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_thread (participant_1_id, participant_2_id)
);

-- Announcements
CREATE TABLE announcements (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    content TEXT NOT NULL,
    author VARCHAR(255) NOT NULL,
    author_id VARCHAR(50) DEFAULT NULL,
    category ENUM('General', 'Emergency', 'Event', 'Academic', 'Exam') DEFAULT 'General',
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    target_audience VARCHAR(200) DEFAULT 'parent,teacher,student,admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_category (category),
    INDEX idx_priority (priority)
);

-- Notifications
CREATE TABLE notifications (
    id VARCHAR(50) PRIMARY KEY,
    target_user_id VARCHAR(50) DEFAULT NULL,
    target_role VARCHAR(50) DEFAULT NULL,
    title VARCHAR(500) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('alert', 'message', 'attendance', 'grade', 'fee', 'announcement') DEFAULT 'alert',
    is_read BOOLEAN DEFAULT FALSE,
    related_entity_type VARCHAR(50) DEFAULT NULL,
    related_entity_id VARCHAR(50) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_read (target_user_id, is_read),
    INDEX idx_role (target_role)
);

-- Timetable Slots
CREATE TABLE timetable_slots (
    id VARCHAR(50) PRIMARY KEY,
    day_of_week ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday') NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    subject VARCHAR(255) NOT NULL,
    teacher VARCHAR(255) NOT NULL,
    room VARCHAR(100) DEFAULT NULL,
    class_group VARCHAR(100) NOT NULL,
    INDEX idx_day (day_of_week)
);

-- =============================================
-- SEED DATA
-- =============================================

-- Insert default admin user (password: admin123, hashed)
INSERT INTO users (id, name, email, password, role, avatar, badge_text) VALUES
('usr_admin_1', 'Dr. Elena Rostova', 'e.rostova@boseischools.edu', '$2a$10$XUk6a0J6K5Q5F5F5F5F5F.abcdefghijklmnopqrstuvwxyz0123456789ABCDEF', 'admin', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150', 'Vice Principal & Operations Director');

-- Insert default teacher
INSERT INTO users (id, name, email, password, role, avatar, badge_text) VALUES
('usr_teacher_1', 'Mr. David Miller', 'd.miller@boseischools.edu', '$2a$10$XUk6a0J6K5Q5F5F5F5F5F.abcdefghijklmnopqrstuvwxyz0123456789ABCDEF', 'teacher', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150', 'Senior Physics & Math Lead | Grade 10 Homeroom');

-- Insert default parent
INSERT INTO users (id, name, email, password, role, avatar, badge_text, associated_student_id) VALUES
('usr_parent_1', 'Sarah Chen', 'sarah.chen@innovate.net', '$2a$10$XUk6a0J6K5Q5F5F5F5F5F.abcdefghijklmnopqrstuvwxyz0123456789ABCDEF', 'parent', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150', 'Parent of Leo Chen (Grade 10A)', 'STU-202601');

-- Insert students
INSERT INTO students (id, name, grade, roll_number, avatar, attendance_rate, gpa, parent_name, parent_email, parent_phone) VALUES
('STU-202601', 'Leo Chen', '10A', '10A-04', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150', 95.50, 3.85, 'Sarah Chen', 'sarah.chen@innovate.net', '+1 (555) 234-5678'),
('STU-202602', 'Maya Patel', '10A', '10A-09', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150', 98.20, 3.96, 'Raj Patel', 'raj.patel@techcorp.com', '+1 (555) 876-5432'),
('STU-202603', 'Marcus Johnson', '10A', '10A-12', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150', 88.00, 3.32, 'Linda Johnson', 'linda.j@mailservice.org', '+1 (555) 345-6789'),
('STU-202604', 'Sophia Williams', '10A', '10A-18', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150', 96.00, 3.75, 'George Williams', 'g.williams@enterprise.com', '+1 (555) 901-2345');

-- Insert sample exam results
INSERT INTO exams (id, student_id, subject, exam_name, score, max_score, exam_date, class_average, grade, feedback) VALUES
('exam_1', 'STU-202601', 'Physics', 'Midterm 1: Dynamics & Energy', 92, 100, '2026-02-10', 81.50, 'A', 'Excellent work on vector calculations and energy conservation theorems.'),
('exam_2', 'STU-202601', 'Mathematics', 'Calculus Trigonometry Test', 88, 100, '2026-02-18', 76.00, 'B+', 'Solid problem solving. Missed minor steps on question 4b.'),
('exam_3', 'STU-202601', 'English Literature', 'Shakespeare Analytical Essay', 95, 100, '2026-02-25', 84.20, 'A', 'Brilliant thesis statement and deeply developed counterarguments.'),
('exam_4', 'STU-202601', 'Chemistry', 'Organic Compounds Quiz', 90, 100, '2026-03-02', 79.80, 'A-', 'Great grasp of functional groups and nomenclature.');

-- Insert sample assignments
INSERT INTO assignments (id, title, subject, class_group, description, due_date, total_points, status, created_by) VALUES
('asn_1', 'Thermodynamics Problem Set #3', 'Physics', 'Grade 10A', 'Solve problems 12 through 28 on page 142. Show all free-body diagrams.', '2026-03-20', 50, 'pending', 'usr_teacher_1'),
('asn_2', 'World War II Historical Essay', 'History', 'Grade 10A', 'Write a 1,500-word analysis on the economic impacts of post-war treaties.', '2026-03-18', 100, 'pending', 'usr_teacher_1'),
('asn_3', 'Derivatives & Limits Lab Assignment', 'Mathematics', 'Grade 10A', 'Complete the GeoGebra interactive graphing assignment.', '2026-03-10', 40, 'graded', 'usr_teacher_1');

-- Insert sample timetable
INSERT INTO timetable_slots (id, day_of_week, start_time, end_time, subject, teacher, room, class_group) VALUES
('tt_1', 'Monday', '08:30:00', '09:25:00', 'Advanced Physics', 'Mr. David Miller', 'Lab 304', 'Grade 10A'),
('tt_2', 'Monday', '09:30:00', '10:25:00', 'Calculus & Geometry', 'Mrs. K. Vance', 'Room 201', 'Grade 10A'),
('tt_3', 'Monday', '10:40:00', '11:35:00', 'World History', 'Dr. H. Sterling', 'Room 114', 'Grade 10A'),
('tt_4', 'Monday', '11:40:00', '12:35:00', 'English Literature', 'Ms. A. Montgomery', 'Room 205', 'Grade 10A');

-- Insert sample announcements
INSERT INTO announcements (id, title, content, author, category, priority) VALUES
('ann_1', 'Annual Science & Innovation Fair 2026', 'We are thrilled to invite all parents, students, and community members to the Bosei High Science Fair.', 'Dr. Elena Rostova', 'Event', 'high'),
('ann_2', 'Urgent: Spring Campus Health & Flu Vaccination Drive', 'Free seasonal flu booster shots will be available at the campus infirmary next Monday and Tuesday.', 'Nurse Brenda Higgins', 'Emergency', 'high'),
('ann_3', 'Term 2 Final Assessment Schedule Published', 'The official timetable for Term 2 Final Examinations is now available.', 'Academic Council', 'Exam', 'medium');

-- Insert sample chat threads
INSERT INTO chat_threads (id, participant_1_id, participant_2_id, subject, student_id) VALUES
('thread_teacher_parent_1', 'usr_parent_1', 'usr_teacher_1', 'Physics Project & Attendance check', 'STU-202601');
