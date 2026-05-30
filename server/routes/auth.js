/** Auth Routes — Login, Register, Profile */
import express from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';
import { generateToken, authenticateToken } from '../middleware/auth.js';

const router = express.Router();

/** POST /api/auth/login */
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required.' });

    // First try to find user by email
    let [users] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) return res.status(401).json({ error: 'Invalid email or password.' });

    const user = users[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password.' });

    if (user.role !== role) {
      return res.status(401).json({ error: `Account is registered as ${user.role}, not ${role}.` });
    }

    const token = generateToken(user);
    res.json({ 
      token, 
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, badgeText: user.badge_text, associatedStudentId: user.associated_student_id } 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/** GET /api/auth/profile — get current user profile */
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, name, email, role, avatar, badge_text, associated_student_id, matched_teacher_id FROM users WHERE id = ?', [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'User not found.' });
    res.json({ user: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;