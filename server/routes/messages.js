/** Messages / Chat API */
import express from 'express';
import { pool } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/messages/threads — fetch all threads for logged-in user, enriched
router.get('/threads', authenticateToken, async (req, res) => {
  try {
    const uid = req.user.id;
    const [rows] = await pool.execute(
      `SELECT * FROM chat_threads
       WHERE participant_1_id = ? OR participant_2_id = ?
       ORDER BY COALESCE(last_timestamp, created_at) DESC`,
      [uid, uid]
    );

    // Enrich threads: resolve participant names/roles/avatars if missing
    const enriched = await Promise.all(rows.map(async (t) => {
      const otherId = t.participant_1_id === uid ? t.participant_2_id : t.participant_1_id;
      let otherName  = t.participant_1_id === uid ? t.participant_2_name  : t.participant_1_name;
      let otherRole  = t.participant_1_id === uid ? t.participant_2_role  : t.participant_1_role;
      let otherAvatar = t.participant_1_id === uid ? t.participant_2_avatar : t.participant_1_avatar;

      // If columns are missing, resolve from users table
      if (!otherName) {
        const [[u]] = await pool.execute('SELECT name, role, avatar FROM users WHERE id = ?', [otherId]);
        if (u) { otherName = u.name; otherRole = u.role; otherAvatar = u.avatar; }
      }

      return {
        ...t,
        other_id:     otherId,
        other_name:   otherName  || 'Unknown',
        other_role:   otherRole  || 'user',
        other_avatar: otherAvatar || null,
      };
    }));

    res.json(enriched);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/messages/threads/:threadId/messages — fetch messages in thread
router.get('/threads/:threadId/messages', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM messages WHERE thread_id = ? ORDER BY created_at ASC',
      [req.params.threadId]
    );
    // Mark messages as read for this user
    await pool.execute(
      'UPDATE messages SET is_read = 1 WHERE thread_id = ? AND receiver_id = ? AND is_read = 0',
      [req.params.threadId, req.user.id]
    );
    // Reset unread count for this user's thread
    await pool.execute(
      'UPDATE chat_threads SET unread_count = 0 WHERE id = ? AND (participant_1_id = ? OR participant_2_id = ?)',
      [req.params.threadId, req.user.id, req.user.id]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/messages/threads/:threadId/send — send a message in a thread
router.post('/threads/:threadId/send', authenticateToken, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) return res.status(400).json({ error: 'Message content is required.' });

    const threadId = req.params.threadId;
    const [threads] = await pool.execute('SELECT * FROM chat_threads WHERE id = ?', [threadId]);
    if (threads.length === 0) return res.status(404).json({ error: 'Thread not found.' });

    const t = threads[0];
    const receiver_id = req.user.id === t.participant_1_id ? t.participant_2_id : t.participant_1_id;

    // Get current sender details from users table to ensure accurate name
    const [[senderRow]] = await pool.execute('SELECT name, role, avatar FROM users WHERE id = ?', [req.user.id]);
    const sender_name   = senderRow?.name   || req.user.name || 'User';
    const sender_role   = senderRow?.role   || req.user.role || 'user';
    const sender_avatar = senderRow?.avatar || null;

    const id = 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);

    await pool.execute(
      'INSERT INTO messages (id, thread_id, sender_id, sender_name, sender_role, sender_avatar, receiver_id, content, is_read) VALUES (?,?,?,?,?,?,?,?,0)',
      [id, threadId, req.user.id, sender_name, sender_role, sender_avatar, receiver_id, content.trim()]
    );

    // Update thread last_message and unread count for receiver
    try {
      await pool.execute(
        'UPDATE chat_threads SET last_message = ?, last_timestamp = NOW(), unread_count = unread_count + 1 WHERE id = ?',
        [content.trim(), threadId]
      );
    } catch (_) {
      await pool.execute('UPDATE chat_threads SET last_message = ? WHERE id = ?', [content.trim(), threadId]);
    }

    const newMsg = {
      id, thread_id: threadId,
      sender_id: req.user.id, sender_name, sender_role, sender_avatar,
      receiver_id, content: content.trim(),
      is_read: false, created_at: new Date().toISOString()
    };

    // Real-time push via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.to(threadId).emit('new_message', newMsg);
      io.to(receiver_id).emit('notification', {
        id: 'notif_' + Date.now(),
        title: `New message from ${sender_name}`,
        message: `"${content.trim().substring(0, 60)}"`,
        type: 'message', read: false, timestamp: 'Just now'
      });
    }

    res.status(201).json(newMsg);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/messages/threads — create a new thread and optional first message
router.post('/threads', authenticateToken, async (req, res) => {
  try {
    const { participant_id, subject, student_id, initial_message } = req.body;
    if (!participant_id || !subject) return res.status(400).json({ error: 'participant_id and subject are required.' });

    // Check if thread already exists between these two users
    const [existing] = await pool.execute(
      `SELECT id FROM chat_threads
       WHERE (participant_1_id = ? AND participant_2_id = ?)
          OR (participant_1_id = ? AND participant_2_id = ?)
       LIMIT 1`,
      [req.user.id, participant_id, participant_id, req.user.id]
    );

    if (existing.length > 0) {
      // Return the existing thread instead of creating a duplicate
      return res.status(200).json({ threadId: existing[0].id, subject, existing: true });
    }

    const [[me]] = await pool.execute('SELECT name, role, avatar FROM users WHERE id = ?', [req.user.id]);
    const [[other]] = await pool.execute('SELECT name, role, avatar FROM users WHERE id = ?', [participant_id]);
    if (!other) return res.status(404).json({ error: 'Participant user not found.' });

    const threadId = 'thread_' + Date.now();
    await pool.execute(
      `INSERT INTO chat_threads (
        id, participant_1_id, participant_2_id,
        participant_1_name, participant_2_name,
        participant_1_role, participant_2_role,
        participant_1_avatar, participant_2_avatar,
        subject, student_id, last_message, last_timestamp, unread_count
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,NOW(),0)`,
      [
        threadId,
        req.user.id, participant_id,
        me?.name || req.user.name, other.name,
        me?.role || req.user.role, other.role,
        me?.avatar || null, other.avatar || null,
        subject, student_id || null,
        initial_message || ''
      ]
    );

    // Insert initial message if provided
    if (initial_message?.trim()) {
      await pool.execute(
        'INSERT INTO messages (id, thread_id, sender_id, sender_name, sender_role, sender_avatar, receiver_id, content, is_read) VALUES (?,?,?,?,?,?,?,?,0)',
        ['msg_' + Date.now(), threadId, req.user.id, me?.name || req.user.name, me?.role || req.user.role, me?.avatar || null, participant_id, initial_message.trim()]
      );
    }

    res.status(201).json({ threadId, subject, existing: false });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
