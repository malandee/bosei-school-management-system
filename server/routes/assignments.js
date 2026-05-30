/** Assignments API */
import express from 'express';
import { pool } from '../db.js';
import { authenticateToken, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// GET /api/assignments
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM assignments ORDER BY due_date DESC, created_at DESC');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/assignments — Teacher/Admin creates assignment
router.post('/', authenticateToken, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { title, subject, class_group, description, due_date, total_points } = req.body;
    if (!title || !subject || !class_group || !due_date) {
      return res.status(400).json({ error: 'Missing required fields: title, subject, class_group, due_date.' });
    }

    const id = 'asn_' + Date.now();
    await pool.execute(
      'INSERT INTO assignments (id, title, subject, class_group, description, due_date, total_points, status, created_by) VALUES (?,?,?,?,?,?,?,\'pending\',?)',
      [id, title, subject, class_group, description, due_date, total_points, req.user.id]
    );

    const io = req.app.get('io');
    if (io) {
      io.emit('new_assignment', { id, title, subject, due_date, total_points });
      await pool.execute(
        'INSERT INTO notifications (id, target_role, title, message, type, is_read) VALUES (?,?,?,?,?,?)',
        ['notif_' + Date.now(), 'all', `New Assignment: ${subject}`, `${title} is due on ${due_date}.`, 'alert', 0]
      );
    }

    res.status(201).json({ id, title, subject, class_group, description, due_date, total_points, status: 'pending' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/assignments/:id/submit — Student submits assignment with PDF file
router.put('/:id/submit', authenticateToken, authorize('student'), upload.single('file'), async (req, res) => {
  try {
    const assignmentId = req.params.id;

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded. Please attach your assignment.' });
    }

    // Verify it's a PDF
    if (!req.file.originalname.toLowerCase().endsWith('.pdf')) {
      return res.status(400).json({ error: 'Only PDF files are allowed for assignment submissions.' });
    }

    const submissionFile = req.file.filename;
    const originalName = req.file.originalname;

    await pool.execute(
      'UPDATE assignments SET status = \'submitted\', student_submission = ?, student_submission_original = ?, submission_date = CURRENT_DATE WHERE id = ?',
      [submissionFile, originalName, assignmentId]
    );

    // Notify teacher
    const io = req.app.get('io');
    if (io) {
      const [asn] = await pool.execute('SELECT created_by, title FROM assignments WHERE id = ?', [assignmentId]);
      if (asn.length > 0 && asn[0].created_by) {
        io.to(asn[0].created_by).emit('notification', {
          id: 'notif_' + Date.now(),
          title: 'Assignment Submitted',
          message: `A student has submitted: ${asn[0].title}`,
          type: 'alert',
          read: false,
          timestamp: 'Just now'
        });
      }
    }

    res.json({
      success: true,
      message: 'Assignment submitted successfully.',
      file: submissionFile,
      originalName: originalName
    });
  } catch (err) {
    console.error('Upload error:', err);
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File too large. Maximum size is 10MB.' });
      }
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Failed to submit assignment: ' + err.message });
  }
});

// GET /api/assignments/:id/download — Download submitted assignment
router.get('/:id/download', authenticateToken, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT student_submission, student_submission_original FROM assignments WHERE id = ?', [req.params.id]);
    if (rows.length === 0 || !rows[0].student_submission) {
      return res.status(404).json({ error: 'No submission found for this assignment.' });
    }

    const filePath = path.join(__dirname, '../uploads/assignments', rows[0].student_submission);
    const downloadName = rows[0].student_submission_original || 'submission.pdf';

    res.download(filePath, downloadName);
  } catch (err) {
    res.status(500).json({ error: 'Failed to download file: ' + err.message });
  }
});

// PUT /api/assignments/:id/grade — Teacher grades assignment
router.put('/:id/grade', authenticateToken, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { score, feedback } = req.body;
    if (score == null) return res.status(400).json({ error: 'Score is required.' });

    await pool.execute(
      'UPDATE assignments SET status = \'graded\', student_score = ?, teacher_feedback = ? WHERE id = ?',
      [score, feedback || null, req.params.id]
    );

    // Notify student
    const io = req.app.get('io');
    if (io) {
      const [asn] = await pool.execute('SELECT title FROM assignments WHERE id = ?', [req.params.id]);
      if (asn.length > 0) {
        io.emit('notification', {
          id: 'notif_' + Date.now(),
          title: 'Assignment Graded',
          message: `${asn[0].title} - Score: ${score}/100`,
          type: 'grade',
          read: false,
          timestamp: 'Just now'
        });
      }
    }

    res.json({ success: true, message: 'Assignment graded.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
