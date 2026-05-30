/**
 * =============================================
 * BOSEI SCHOOL MANAGEMENT ECOSYSTEM — BACKEND
 * Node.js + Express + MySQL + Socket.IO
 * =============================================
 */
import 'dotenv/config';
import http from 'http';
import express from 'express';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure upload directories exist
const uploadsDir = path.join(__dirname, 'uploads');
const assignmentsDir = path.join(uploadsDir, 'assignments');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
if (!fs.existsSync(assignmentsDir)) fs.mkdirSync(assignmentsDir, { recursive: true });

// Modules
import { pool, initializeDatabase } from './db.js';
import { initSocketIO } from './socket.js';
import { authenticateToken } from './middleware/auth.js';

// Routes
import authRoutes from './routes/auth.js';
import studentsRoutes from './routes/students.js';
import attendanceRoutes from './routes/attendance.js';
import assignmentsRoutes from './routes/assignments.js';
import examsRoutes from './routes/exams.js';
import messagesRoutes from './routes/messages.js';
import usersRoutes from './routes/users.js';
import announcementsRoutes from './routes/announcements.js';
import adminRoutes from './routes/admin.js';

// Setup Express
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static frontend build
app.use(express.static(path.join(__dirname, '../dist')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/assignments', assignmentsRoutes);
app.use('/api/exams', examsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/announcements', announcementsRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Bosei School Backend Online', timestamp: new Date().toISOString() });
});

// Catch-all: serve frontend SPA
app.get('/*splat', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist', 'index.html'));
});

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
const io = initSocketIO(server);
app.set('io', io);

// Seed default user accounts (with proper bcrypt hashes)
async function seedUsers() {
  try {
    const { default: bcrypt } = await import('bcryptjs');
    const usersToSeed = [
      { id: 'usr_admin_1', name: 'Dr. Elena Rostova', email: 'e.rostova@boseischools.edu', role: 'admin', password: 'admin123' },
      { id: 'usr_teacher_1', name: 'Mr. David Miller', email: 'd.miller@boseischools.edu', role: 'teacher', password: 'teacher123' },
      { id: 'usr_parent_1', name: 'Sarah Chen', email: 'sarah.chen@innovate.net', role: 'parent', password: 'parent123' },
      { id: 'usr_student_1', name: 'Leo Chen', email: 'leo.chen@student.boseischools.edu', role: 'student', password: 'student123' },
    ];

    for (const u of usersToSeed) {
      try {
        const pwHash = await bcrypt.hash(u.password, 10);
        await pool.execute(
          `INSERT INTO users (id, name, email, password, role)
           VALUES (?,?,?,?,?)
           ON DUPLICATE KEY UPDATE
             name = VALUES(name),
             email = VALUES(email),
             password = VALUES(password),
             role = VALUES(role)`,
          [u.id, u.name, u.email, pwHash, u.role]
        );
      } catch (_) {}
    }
    console.log('✅ Default user accounts seeded.');
  } catch (err) {
    console.error('❌ Seed error:', err.message);
  }
}

async function startServer() {
  await initializeDatabase();
  await seedUsers();

  server.listen(PORT, () => {
    console.log('');
    console.log('🏫 =============================================');
    console.log('   BOSEI SCHOOL MANAGEMENT ECOSYSTEM');
    console.log('   Backend Server Running');
    console.log('🏫 =============================================');
    console.log(`   🌐 API & Frontend: http://localhost:${PORT}`);
    console.log(`   🔌 Socket.IO: Active`);
    console.log(`   💾 MySQL: Connected`);
    console.log(`   📡 CORS: Enabled`);
    console.log('🏫 =============================================\n');
  });
}

startServer().catch((err) => {
  console.error('❌ Failed to start server:', err.message);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await pool.end();
  process.exit(0);
});

export default app;
