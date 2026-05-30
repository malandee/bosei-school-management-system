/** Students API */
import express from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// GET /api/students
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT s.*, sc.name AS class_name
      FROM students s
      LEFT JOIN school_classes sc ON s.class_id = sc.id
      ORDER BY s.name
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/students/:id
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT s.*, sc.name AS class_name
      FROM students s
      LEFT JOIN school_classes sc ON s.class_id = sc.id
      WHERE s.id = ?
    `, [req.params.id]);
    res.json(rows[0] || {});
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/students — Admit new student with auto profile and password creation
router.post('/', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const {
      name, class_id, roll_number, date_of_birth, gender, address,
      nationality, blood_group, religion, admission_date,
      emergency_contact_name, emergency_contact_phone, medical_notes,
      parent_name, parent_email, parent_phone, login_email, login_password
    } = req.body;

    if (!name) return res.status(400).json({ error: 'Student name is required.' });

    // Auto-generate login email if not provided
    const studentId = 'STU-' + Date.now();
    const nameParts = name.trim().toLowerCase().split(' ');
    const autoEmail = login_email || `${nameParts[0]}.${nameParts[nameParts.length - 1]}@student.boseischools.edu`;
    const autoPassword = login_password || name.split(' ')[0].toLowerCase() + '123';

    // Get class name
    let className = '';
    if (class_id) {
      const [[cls]] = await pool.execute('SELECT name FROM school_classes WHERE id = ?', [class_id]);
      className = cls?.name || '';
    }

    // Create user account for the student
    const userId = 'usr_stu_' + Date.now();
    const hashedPassword = await bcrypt.hash(autoPassword, 10);
    await pool.execute(
      'INSERT INTO users (id, name, email, password, role, badge_text, associated_student_id) VALUES (?,?,?,?,?,?,?)',
      [userId, name, autoEmail, hashedPassword, 'student', `${className} Student`, studentId]
    );

    // Insert student record
    await pool.execute(
      `INSERT INTO students (
        id, name, class_id, roll_number, date_of_birth, gender, address,
        nationality, blood_group, religion, admission_date,
        emergency_contact_name, emergency_contact_phone, medical_notes,
        parent_name, parent_email, parent_phone, login_email, login_password_plain, user_id,
        attendance_rate, gpa
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        studentId, name, class_id || null, roll_number || null,
        date_of_birth || null, gender || null, address || null,
        nationality || null, blood_group || null, religion || null,
        admission_date || new Date().toISOString().split('T')[0],
        emergency_contact_name || null, emergency_contact_phone || null, medical_notes || null,
        parent_name || null, parent_email || null, parent_phone || null,
        autoEmail, autoPassword, userId, 100.0, 0.0
      ]
    );

    // Update class student count
    if (class_id) {
      await pool.execute('UPDATE school_classes SET student_count = student_count + 1 WHERE id = ?', [class_id]);
    }

    res.status(201).json({
      id: studentId,
      name,
      class_id,
      class_name: className,
      roll_number,
      login_email: autoEmail,
      login_password_plain: autoPassword,
      user_id: userId,
      admission_date: admission_date || new Date().toISOString().split('T')[0],
      attendance_rate: 100,
      gpa: 0
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/students/:id
router.delete('/:id', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const [[student]] = await pool.execute('SELECT user_id, class_id FROM students WHERE id = ?', [req.params.id]);
    if (student?.user_id) {
      await pool.execute('DELETE FROM users WHERE id = ?', [student.user_id]);
    }
    if (student?.class_id) {
      await pool.execute('UPDATE school_classes SET student_count = GREATEST(student_count - 1, 0) WHERE id = ?', [student.class_id]);
    }
    await pool.execute('DELETE FROM students WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
