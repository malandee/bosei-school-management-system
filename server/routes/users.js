/** Users API — Teachers, Parents, Password Management */
import express from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// GET /api/users — all teachers and parents
router.get('/', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, avatar, badge_text, associated_student_id, matched_teacher_id, phone FROM users WHERE role IN ("teacher","parent") ORDER BY role, name'
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/users/teachers
router.get('/teachers', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, avatar, badge_text, phone FROM users WHERE role = "teacher" ORDER BY name'
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/users/parents
router.get('/parents', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, avatar, badge_text, associated_student_id, matched_teacher_id, phone FROM users WHERE role = "parent" ORDER BY name'
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/users — Add teacher or parent with custom password
router.post('/', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const { name, role, email, phone, password, badge_text } = req.body;
    if (!name || !role || !email || !password) {
      return res.status(400).json({ error: 'name, role, email, and password are required.' });
    }
    if (!['teacher', 'parent'].includes(role)) {
      return res.status(400).json({ error: 'Role must be teacher or parent.' });
    }

    const id = 'u_' + role + '_' + Date.now();
    const hashed = await bcrypt.hash(password, 10);
    await pool.execute(
      'INSERT INTO users (id, name, email, password, role, phone, badge_text) VALUES (?,?,?,?,?,?,?)',
      [id, name, email, hashed, role, phone || null, badge_text || (role === 'teacher' ? 'Faculty Member' : 'Parent / Guardian')]
    );

    res.status(201).json({ id, name, role, email, password });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/users/:id
router.delete('/:id', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    await pool.execute('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/users/:id/set-password — set custom password
router.put('/:id/set-password', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    const hashed = await bcrypt.hash(password, 10);
    await pool.execute('UPDATE users SET password = ? WHERE id = ?', [hashed, req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/users/:id/reset-password — reset to role default
router.put('/:id/reset-password', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const [[user]] = await pool.execute('SELECT role FROM users WHERE id = ?', [req.params.id]);
    const defaultPw = user?.role === 'teacher' ? 'teacher123' : user?.role === 'parent' ? 'parent123' : 'demo123';
    const hashed = await bcrypt.hash(defaultPw, 10);
    await pool.execute('UPDATE users SET password = ? WHERE id = ?', [hashed, req.params.id]);
    res.json({ success: true, password: defaultPw });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
