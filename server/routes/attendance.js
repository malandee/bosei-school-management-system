/** Attendance API */
import express from 'express';
import { pool } from '../db.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// GET /api/attendance
router.get('/', authenticateToken, async (req, res) => {
  try {
    let query = 'SELECT * FROM attendance';
    const params = [];
    const where = [];
    if (req.query.student_id) { where.push('student_id = ?'); params.push(req.query.student_id); }
    if (where.length) query += ' WHERE ' + where.join(' AND ');
    query += ' ORDER BY date DESC, created_at DESC';
    const [rows] = await pool.execute(query, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/attendance — mark attendance (once per student per day)
router.post('/', authenticateToken, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { student_id, student_name, status, remarks } = req.body;
    if (!student_id || !student_name || !status) {
      return res.status(400).json({ error: 'student_id, student_name, and status are required.' });
    }

    const today = new Date().toISOString().split('T')[0];

    // Check: has this student already been marked today?
    const [existing] = await pool.execute(
      'SELECT id, status, created_by FROM attendance WHERE student_id = ? AND date = ? LIMIT 1',
      [student_id, today]
    );

    if (existing.length > 0) {
      // Already marked today — return conflict with existing record info
      return res.status(409).json({
        error: `${student_name} has already been marked as "${existing[0].status}" for today (${today}). Use the edit button to update.`,
        existingId: existing[0].id,
        existingStatus: existing[0].status
      });
    }

    const id = 'att_' + Date.now();
    const notified_parent = status === 'absent' || status === 'late';

    await pool.execute(
      'INSERT INTO attendance (id, student_id, student_name, date, status, remarks, notified_parent, created_by) VALUES (?,?,?,?,?,?,?,?)',
      [id, student_id, student_name, today, status, remarks || null, notified_parent, req.user.id]
    );

    // Real-time parent notification
    const io = req.app.get('io');
    if (io && notified_parent) {
      const [parentRows] = await pool.execute(
        'SELECT * FROM users WHERE associated_student_id = ? AND role = "parent"',
        [student_id]
      );
      if (parentRows.length > 0) {
        const parent = parentRows[0];
        io.to(parent.id).emit('notification', {
          id: 'notif_' + Date.now(),
          title: `Attendance Alert: ${student_name} marked ${status.toUpperCase()}`,
          message: `Recorded on ${today}. Remarks: ${remarks || 'None provided.'}`,
          timestamp: 'Just now', read: false, type: 'attendance', targetRole: 'parent'
        });
        // Persist notification
        try {
          await pool.execute(
            'INSERT INTO notifications (id, target_user_id, target_role, title, message, type, is_read) VALUES (?,?,?,?,?,?,?)',
            ['notif_' + Date.now(), parent.id, 'parent',
              `Attendance: ${student_name} marked ${status}`,
              `Date: ${today}. Remarks: ${remarks || 'None'}`, 'attendance', 0]
          );
        } catch (_) {}
      }
    }

    res.status(201).json({ id, student_id, student_name, date: today, status, remarks, notified_parent });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/attendance/:id — edit an existing attendance record (teacher/admin only)
router.put('/:id', authenticateToken, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { status, remarks } = req.body;
    if (!status) return res.status(400).json({ error: 'status is required.' });

    const [existing] = await pool.execute('SELECT * FROM attendance WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ error: 'Attendance record not found.' });

    const notified_parent = status === 'absent' || status === 'late';
    await pool.execute(
      'UPDATE attendance SET status = ?, remarks = ?, notified_parent = ?, created_by = ? WHERE id = ?',
      [status, remarks || null, notified_parent, req.user.id, req.params.id]
    );

    res.json({ success: true, id: req.params.id, status, remarks, notified_parent });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
