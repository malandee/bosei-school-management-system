/** Announcements API */
import express from 'express';
import { pool } from '../db.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

// GET /api/announcements
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM announcements ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/announcements
router.post('/', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const { title, content, category, priority, target_audience } = req.body;
    if (!title || !content) return res.status(400).json({ error: 'title and content required.' });

    const id = 'ann_' + Date.now();
    await pool.execute(
      'INSERT INTO announcements (id, title, content, author, author_id, category, priority, target_audience) VALUES (?,?,?,?,?,?,?,?)',
      [id, title, content, req.user.name, req.user.id, category || 'General', priority || 'medium', target_audience || 'all']
    );

    const io = req.app.get('io');
    if (io) {
      io.emit('new_announcement', { id, title, content, category, priority });
    }

    res.status(201).json({ id, title, content, category, priority });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
