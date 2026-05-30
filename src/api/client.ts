/**
 * Bosei API Client — All HTTP calls to the backend
 */
// @ts-ignore
const API_BASE = import.meta?.env?.VITE_API_URL || 'http://localhost:5000/api';

let authToken: string | null = null;

/** Set auth token (from login) */
export function setAuthToken(token: string) {
  authToken = token;
  localStorage.setItem('bosei_token', token);
}

/** Get stored token */
export function getAuthToken(): string | null {
  if (!authToken) {
    authToken = localStorage.getItem('bosei_token');
  }
  return authToken;
}

/** Clear auth */
export function clearAuth() {
  authToken = null;
  localStorage.removeItem('bosei_token');
}

/** Build headers with auth */
function headers(contentType = 'application/json') {
  const h: Record<string, string> = { 'Content-Type': contentType };
  const token = getAuthToken();
  if (token) h['Authorization'] = `Bearer ${token}`;
  return h;
}

/** Backend connection status */
let backendAvailable = true;

export function isBackendAvailable(): boolean { return backendAvailable; }

/** Generic fetch wrapper with error handling */
async function api(path: string, options: RequestInit = {}, parseJson = true): Promise<any> {
  try {
    const token = getAuthToken();
    // For FormData, don't set Content-Type - let browser set it with boundary
    const baseHeaders: Record<string, string> = options.body instanceof FormData ? {} : headers();
    if (token) baseHeaders['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { ...baseHeaders, ...(options.headers as Record<string, string>) },
    });
    backendAvailable = true;
    if (!parseJson) {
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
      }
      return { success: true };
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  } catch (err: any) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      backendAvailable = false;
      throw new Error('Backend server is offline. Please start the server with: npm run server');
    }
    throw err;
  }
}

// ─── AUTH ───
export const apiAuth = {
  login: (email: string, password: string, role: string) =>
    api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password, role }) }),
  profile: () => api('/auth/profile'),
};

// ─── STUDENTS ───
export const apiStudents = {
  getAll: () => api('/students'),
  getById: (id: string) => api(`/students/${id}`),
  create: (data: {
    name: string; roll_number?: string; class_id?: string;
    date_of_birth?: string; gender?: string; address?: string; nationality?: string;
    blood_group?: string; religion?: string; admission_date?: string;
    emergency_contact_name?: string; emergency_contact_phone?: string; medical_notes?: string;
    parent_name?: string; parent_email?: string; parent_phone?: string;
  }) => api('/students', { method: 'POST', body: JSON.stringify(data) }),
};

// ─── ATTENDANCE ───
export const apiAttendance = {
  getAll: (studentId?: string) => api(`/attendance${studentId ? `?student_id=${studentId}` : ''}`),
  record: (data: { student_id: string; student_name: string; status: string; remarks?: string }) =>
    api('/attendance', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: { status: string; remarks?: string }) =>
    api(`/attendance/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// ─── ASSIGNMENTS ───
export const apiAssignments = {
  getAll: () => api('/assignments'),
  create: (data: { title: string; subject: string; class_group: string; description: string; due_date: string; total_points: number }) =>
    api('/assignments', { method: 'POST', body: JSON.stringify(data) }),
  submit: (id: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api(`/assignments/${id}/submit`, { method: 'PUT', body: formData }, false);
  },
  grade: (id: string, score: number, feedback: string) =>
    api(`/assignments/${id}/grade`, { method: 'PUT', body: JSON.stringify({ score, feedback }) }),
  download: (id: string) => api(`/assignments/${id}/download`),
};

// ─── EXAMS ───
export const apiExams = {
  getAll: (studentId?: string) => api(`/exams${studentId ? `?student_id=${studentId}` : ''}`),
  create: (data: { student_id: string; subject: string; exam_name: string; score: number; max_score?: number; exam_date?: string; class_average?: number; grade?: string; feedback?: string }) =>
    api('/exams', { method: 'POST', body: JSON.stringify(data) }),
};

// ─── MESSAGES ───
export const apiMessages = {
  getThreads: () => api('/messages/threads'),
  getThreadMessages: (threadId: string) => api(`/messages/threads/${threadId}/messages`),
  sendMessage: (threadId: string, content: string) =>
    api(`/messages/threads/${threadId}/send`, { method: 'POST', body: JSON.stringify({ content }) }),
  createThread: (data: { participant_id: string; subject: string; student_id?: string; initial_message?: string }) =>
    api('/messages/threads', { method: 'POST', body: JSON.stringify(data) }),
};

// ─── USERS (Teachers & Parents) ───
export const apiUsers = {
  getAll: () => api('/users'),
  getTeachers: () => api('/users/teachers'),
  getParents: () => api('/users/parents'),
  create: (data: { name: string; role: 'teacher' | 'parent'; email: string; phone?: string; password: string; badge_text?: string }) =>
    api('/users', { method: 'POST', body: JSON.stringify(data) }),
  delete: (id: string) => api(`/users/${id}`, { method: 'DELETE' }),
  setPassword: (id: string, password: string) =>
    api(`/users/${id}/set-password`, { method: 'PUT', body: JSON.stringify({ password }) }),
  resetPassword: (id: string) => api(`/users/${id}/reset-password`, { method: 'PUT' }),
};

// ─── ADMIN ───
export const apiAdmin = {
  getClasses: () => api('/admin/classes'),
  createClass: (data: { name: string; teacher_id?: string }) =>
    api('/admin/classes', { method: 'POST', body: JSON.stringify(data) }),
  updateClass: (id: string, data: { name: string; teacher_id?: string }) =>
    api(`/admin/classes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteClass: (id: string) => api(`/admin/classes/${id}`, { method: 'DELETE' }),
  getMatches: () => api('/admin/matches'),
  createMatch: (data: { parent_id: string; teacher_id: string; student_id: string; relationship?: string }) =>
    api('/admin/matches', { method: 'POST', body: JSON.stringify(data) }),
  getTimetable: (day?: string, classId?: string) => {
    const params = new URLSearchParams();
    if (day) params.append('day', day);
    if (classId) params.append('class_id', classId);
    const qs = params.toString();
    return api(`/admin/timetable${qs ? `?${qs}` : ''}`);
  },
  createTimetableSlot: (data: { day_of_week: string; start_time: string; end_time: string; subject: string; teacher_id?: string; room?: string; class_id?: string; class_name: string }) =>
    api('/admin/timetable', { method: 'POST', body: JSON.stringify(data) }),
  deleteTimetableSlot: (id: string) => api(`/admin/timetable/${id}`, { method: 'DELETE' }),
  getNotifications: () => api('/admin/notifications'),
  markRead: (id: string) => api(`/admin/notifications/${id}/read`, { method: 'PUT' }),
  markAllRead: () => api('/admin/notifications/read-all', { method: 'PUT' }),
};

// ─── STUDENTS ADMIN ───
export const apiStudentsAdmin = {
  delete: (id: string) => api(`/students/${id}`, { method: 'DELETE' }),
};

// ─── ANNOUNCEMENTS ───
export const apiAnnouncements = {
  getAll: () => api('/announcements'),
  create: (data: { title: string; content: string; category?: string; priority?: string; target_audience?: string }) =>
    api('/announcements', { method: 'POST', body: JSON.stringify(data) }),
};
