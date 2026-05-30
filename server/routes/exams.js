/** Exams / Grades API */
import express from 'express';
import { pool } from '../db.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// GET /api/exams
router.get('/', authenticateToken, async (req, res) => {
  try {
    let query = 'SELECT * FROM exams';
    const params = [];
    if (req.query.student_id) { query += ' WHERE student_id = ?'; params.push(req.query.student_id); }
    query += ' ORDER BY exam_date DESC';
    const [rows] = await pool.execute(query, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/exams
router.post('/', authenticateToken, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { student_id, subject, exam_name, score, max_score, exam_date, class_average, grade, feedback } = req.body;
    if (!student_id || !subject || !exam_name || score == null) return res.status(400).json({ error: 'Missing required fields.' });

    const id = 'exam_' + Date.now();
    await pool.execute(
      'INSERT INTO exams (id, student_id, subject, exam_name, score, max_score, exam_date, class_average, grade, feedback, teacher_id) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
      [id, student_id, subject, exam_name, score, max_score || 100, exam_date || new Date().toISOString().split('T')[0], class_average || 0, grade, feedback || null, req.user.id]
    );

    // Real-time notification to parent
    const io = req.app.get('io');
    if (io) {
      const [parentRows] = await pool.execute('SELECT * FROM users WHERE associated_student_id = ? AND role = "parent"', [student_id]);
      if (parentRows.length > 0) {
        io.to(parentRows[0].id).emit('notification', {
          id: 'notif_' + Date.now(), title: `New Grade: ${subject}`, message: `Score: ${score}/${max_score || 100} (Grade: ${grade})`,
          timestamp: 'Just now', read: false, type: 'grade', targetRole: 'parent'
        });
      }
    }

    res.status(201).json({ id, student_id, subject, exam_name, score, max_score, grade, feedback });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
