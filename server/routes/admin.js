/** Admin Routes — Classes, Matches, Timetable, Notifications */
import express from 'express';
import { pool } from '../db.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// ─── School Classes ───────────────────────────────────────────
router.get('/classes', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT sc.*, u.name AS teacher_name
      FROM school_classes sc
      LEFT JOIN users u ON sc.teacher_id = u.id
      ORDER BY sc.name
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/classes', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const { name, teacher_id } = req.body;
    if (!name) return res.status(400).json({ error: 'Class name is required.' });
    const id = 'cls_' + Date.now();
    await pool.execute('INSERT INTO school_classes (id, name, teacher_id) VALUES (?,?,?)', [id, name, teacher_id || null]);
    res.status(201).json({ id, name, teacher_id: teacher_id || null });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/classes/:id', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const { name, teacher_id } = req.body;
    await pool.execute('UPDATE school_classes SET name = ?, teacher_id = ? WHERE id = ?', [name, teacher_id || null, req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/classes/:id', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    await pool.execute('DELETE FROM school_classes WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── Parent-Teacher Matches ───────────────────────────────────
router.get('/matches', authenticateToken, authorize('admin'), async (req, res) => {
  try { const [rows] = await pool.execute('SELECT * FROM parent_teacher_matches'); res.json(rows); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/matches', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const { parent_id, teacher_id, student_id, relationship } = req.body;
    await pool.execute('INSERT INTO parent_teacher_matches (parent_id, teacher_id, student_id, relationship) VALUES (?,?,?,?)',
      [parent_id, teacher_id, student_id, relationship || 'Parent / Guardian']);
    await pool.execute('UPDATE users SET matched_teacher_id = ? WHERE id = ? AND role = "parent"', [teacher_id, parent_id]);
    res.status(201).json({ parent_id, teacher_id, student_id });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── Timetable ───────────────────────────────────────────────
router.get('/timetable', authenticateToken, async (req, res) => {
  try {
    let query = 'SELECT * FROM timetable_slots';
    const params = [];
    const conditions = [];
    if (req.query.day) { conditions.push('day_of_week = ?'); params.push(req.query.day); }
    if (req.query.class_id) { conditions.push('class_id = ?'); params.push(req.query.class_id); }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY FIELD(day_of_week,"Monday","Tuesday","Wednesday","Thursday","Friday"), start_time';
    const [rows] = await pool.execute(query, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/timetable', authenticateToken, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const { day_of_week, start_time, end_time, subject, teacher_id, room, class_id, class_name } = req.body;
    if (!day_of_week || !start_time || !end_time || !subject || !class_name) {
      return res.status(400).json({ error: 'day_of_week, start_time, end_time, subject, and class_name are required.' });
    }
    const id = 'tt_' + Date.now();

    let teacherName = '';
    if (teacher_id) {
      const [[teacher]] = await pool.execute('SELECT name FROM users WHERE id = ?', [teacher_id]);
      teacherName = teacher?.name || '';
    } else if (req.user.role === 'teacher') {
      const [[self]] = await pool.execute('SELECT name FROM users WHERE id = ?', [req.user.id]);
      teacherName = self?.name || '';
    }

    await pool.execute(
      'INSERT INTO timetable_slots (id, day_of_week, start_time, end_time, subject, teacher_id, teacher_name, room, class_id, class_name, created_by) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
      [id, day_of_week, start_time, end_time, subject, teacher_id || req.user.id, teacherName, room || null, class_id || null, class_name, req.user.id]
    );

    res.status(201).json({ id, day_of_week, start_time, end_time, subject, teacher_name: teacherName, room, class_id, class_name });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/timetable/:id', authenticateToken, authorize('admin', 'teacher'), async (req, res) => {
  try {
    await pool.execute('DELETE FROM timetable_slots WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── Notifications ───────────────────────────────────────────
router.get('/notifications', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM notifications WHERE target_user_id = ? OR target_role = ? OR target_role = "all" ORDER BY created_at DESC LIMIT 50',
      [req.user.id, req.user.role]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    await pool.execute('UPDATE notifications SET is_read = 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/notifications/read-all', authenticateToken, async (req, res) => {
  try {
    await pool.execute('UPDATE notifications SET is_read = 1 WHERE target_user_id = ?', [req.user.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
