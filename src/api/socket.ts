/**
 * Bosei Socket.IO Client — Real-time messaging & notifications
 */
import { io, Socket } from 'socket.io-client';
import { getAuthToken, clearAuth } from './client';

// @ts-ignore
const SOCKET_URL = import.meta?.env?.VITE_SOCKET_URL || 'http://localhost:5000';

let socket: Socket | null = null;

/** Type-safe event callbacks */
export type OnMessage = (msg: any) => void;
export type OnNotification = (notif: any) => void;
export type OnAssignment = (asn: any) => void;
export type OnAnnouncement = (ann: any) => void;

let onMessageCb: OnMessage | null = null;
let onNotificationCb: OnNotification | null = null;
let onAssignmentCb: OnAssignment | null = null;
let onAnnouncementCb: OnAnnouncement | null = null;

/** Connect to Socket.IO server with JWT */
export function connectSocket(): void {
  const token = getAuthToken();
  if (!token) return;

  if (socket && socket.connected) {
    // Already connected, just re-authenticate if needed
    socket.emit('authenticate', token, () => {});
    return;
  }

  socket = io(SOCKET_URL, {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 3000,
  });

  socket.on('connect', () => {
    console.log('🟢 Socket.IO connected');
    socket?.emit('authenticate', token, (res: any) => {
      if (res?.success) {
        console.log('🔐 Socket authenticated');
      }
    });
  });

  socket.on('connect_error', (err) => {
    console.warn('⚠️ Socket.IO connection error:', err.message);
  });

  socket.on('disconnect', () => {
    console.log('🔴 Socket.IO disconnected');
  });

  // ─── Real-time events ───
  socket.on('new_message', (msg: any) => {
    console.log('💬 New real-time message:', msg);
    onMessageCb?.(msg);
  });

  socket.on('notification', (notif: any) => {
    console.log('🔔 Real-time notification:', notif);
    onNotificationCb?.(notif);
  });

  socket.on('new_assignment', (asn: any) => {
    console.log('📋 New assignment broadcast:', asn);
    onAssignmentCb?.(asn);
  });

  socket.on('new_announcement', (ann: any) => {
    console.log('📢 New announcement:', ann);
    onAnnouncementCb?.(ann);
  });

  socket.on('disconnect', () => {
    socket = null;
  });
}

/** Register callback for new messages */
export function onMessage(cb: OnMessage): void {
  onMessageCb = cb;
}

/** Register callback for notifications */
export function onNotification(cb: OnNotification): void {
  onNotificationCb = cb;
}

/** Register callback for new assignments */
export function onNewAssignment(cb: OnAssignment): void {
  onAssignmentCb = cb;
}

/** Register callback for new announcements */
export function onNewAnnouncement(cb: OnAnnouncement): void {
  onAnnouncementCb = cb;
}

/** Send a real-time message via Socket.IO */
export function sendSocketMessage(threadId: string, content: string): void {
  socket?.emit('send_message', { thread_id: threadId, content }, (res: any) => {
    if (res?.error) console.error('Socket send error:', res.error);
  });
}

/** Join a chat thread room */
export function joinThread(threadId: string): void {
  socket?.emit('join_thread', threadId);
}

/** Disconnect socket */
export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
  onMessageCb = null;
  onNotificationCb = null;
  onAssignmentCb = null;
  onAnnouncementCb = null;
  clearAuth();
}

/** Check if socket is connected */
export function isConnected(): boolean {
  return socket?.connected ?? false;
}

/** Get socket instance (for advanced usage) */
export function getSocket(): Socket | null {
  return socket;
}
