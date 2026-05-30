/** Socket.IO Real-Time Handlers */
import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import { JWT_SECRET } from './middleware/auth.js';
import { pool } from './db.js';

/** Initialize Socket.IO on an HTTP server */
export function initSocketIO(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
    pingTimeout: 60000,
    pingInterval: 25000
  });

  io.on('connection', (socket) => {
    console.log(`🟢 Socket connected: ${socket.id}`);

    /** Authenticate socket with JWT */
    socket.on('authenticate', async (token, callback) => {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        socket.userId = decoded.id;
        socket.userRole = decoded.role;
        socket.join(decoded.id); // Join user's personal room

        // Join all chat threads the user is part of
        const [threads] = await pool.execute(
          'SELECT id FROM chat_threads WHERE participant_1_id = ? OR participant_2_id = ?',
          [decoded.id, decoded.id]
        );
        threads.forEach(t => socket.join(t.id));

        callback({ success: true, message: 'Authenticated' });
      } catch (err) {
        callback({ success: false, message: 'Invalid token' });
      }
    });

    /** Client sends a real-time message */
    socket.on('send_message', async (data, callback) => {
      if (!socket.userId) return callback?.({ error: 'Not authenticated' });

      try {
        const { thread_id, content } = data;
        if (!thread_id || !content) return callback?.({ error: 'Missing fields' });

        const msgId = 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
        const [thread] = await pool.execute('SELECT * FROM chat_threads WHERE id = ?', [thread_id]);
        if (!thread.length) return callback?.({ error: 'Thread not found' });

        const t = thread[0];
        const receiverId = socket.userId === t.participant_1_id ? t.participant_2_id : t.participant_1_id;

        await pool.execute(
          'INSERT INTO messages (id, thread_id, sender_id, sender_name, sender_role, receiver_id, content, is_read) VALUES (?,?,?,?,?,?,?,0)',
          [msgId, thread_id, socket.userId, socket.user?.name || 'User', socket.userRole, receiverId, content]
        );

        try {
          await pool.execute('UPDATE chat_threads SET last_message = ?, last_timestamp = NOW() WHERE id = ?', [content, thread_id]);
        } catch (err) {
          if (err?.code === 'ER_BAD_FIELD_ERROR') {
            await pool.execute('UPDATE chat_threads SET last_message = ? WHERE id = ?', [content, thread_id]);
          } else {
            throw err;
          }
        }

        const newMsg = { id: msgId, thread_id, sender_id: socket.userId, sender_name: socket.user?.name || 'User', sender_role: socket.userRole, content, timestamp: new Date().toISOString() };

        // Emit to all clients in the thread room
        io.to(thread_id).emit('new_message', newMsg);

        // Push notification to receiver
        io.to(receiverId).emit('notification', {
          id: 'notif_' + Date.now(), title: `New Message`, message: `"${content.substring(0, 50)}..."`,
          timestamp: 'Just now', read: false, type: 'message'
        });

        callback?.({ success: true, message: newMsg });
      } catch (err) {
        callback?.({ error: err.message });
      }
    });

    /** Client requests to join a chat thread room */
    socket.on('join_thread', (threadId) => {
      socket.join(threadId);
    });

    /** Disconnect */
    socket.on('disconnect', () => {
      console.log(`🔴 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}
