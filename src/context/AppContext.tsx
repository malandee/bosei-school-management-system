import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  Role, UserProfile, Student, NotificationItem, ChatThread, Message,
  ExamResult, Assignment, AttendanceRecord, Announcement, TimetableSlot,
  LoginCredentials, SchoolUser, SchoolClass, ParentTeacherMatch
} from '../types';
import * as api from '../api/client';
import { connectSocket, disconnectSocket, onMessage as onSocketMessage, onNotification as onSocketNotification } from '../api/socket';

export type TabType = 'dashboard' | 'messages' | 'performance' | 'assignments' | 'attendance' | 'timetable' | 'announcements' | 'admin';

interface AppContextType {
  role: Role;
  setRole: (role: Role) => void;
  user: UserProfile;
  currentTab: TabType;
  setCurrentTab: (tab: TabType) => void;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => void;
  loginError: string | null;

  students: Student[];
  loadStudents: () => Promise<void>;
  admitStudent: (data: {
    name: string; rollNumber?: string; classId?: string;
    dateOfBirth?: string; gender?: string; address?: string; nationality?: string;
    bloodGroup?: string; religion?: string; admissionDate?: string;
    emergencyContactName?: string; emergencyContactPhone?: string; medicalNotes?: string;
    parentName?: string; parentEmail?: string; parentPhone?: string;
    loginEmail?: string; loginPassword?: string;
  }) => Promise<any>;

  notifications: NotificationItem[];
  loadNotifications: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;

  threads: ChatThread[];
  loadThreads: () => Promise<void>;
  activeThreadId: string | null;
  setActiveThreadId: (id: string | null) => void;
  messages: Record<string, Message[]>;
  loadThreadMessages: (threadId: string) => Promise<void>;
  sendMessage: (threadId: string, content: string) => Promise<void>;
  startNewThread: (participantId: string, subject: string, initialMessage: string) => Promise<void>;

  exams: ExamResult[];
  loadExams: (studentId?: string) => Promise<void>;
  addExamResult: (exam: Omit<ExamResult, 'id'>) => Promise<void>;

  assignments: Assignment[];
  loadAssignments: () => Promise<void>;
  submitAssignment: (id: string, file: File) => Promise<void>;
  gradeAssignment: (id: string, score: number, feedback: string) => Promise<void>;
  createAssignment: (newAsn: Omit<Assignment, 'id' | 'status'>) => Promise<void>;

  attendance: AttendanceRecord[];
  loadAttendance: () => Promise<void>;
  recordAttendance: (studentId: string, status: 'present' | 'absent' | 'late' | 'excused', remarks?: string) => Promise<void>;
  updateAttendance: (id: string, status: 'present' | 'absent' | 'late' | 'excused', remarks?: string) => Promise<void>;

  announcements: Announcement[];
  loadAnnouncements: () => Promise<void>;
  createAnnouncement: (ann: Omit<Announcement, 'id' | 'date' | 'author'>) => Promise<void>;

  timetable: TimetableSlot[];
  loadTimetable: () => Promise<void>;
  createTimetableSlot: (data: Omit<TimetableSlot, 'id'>) => Promise<void>;
  deleteTimetableSlot: (id: string) => Promise<void>;

  schoolUsers: SchoolUser[];
  schoolClasses: SchoolClass[];
  parentTeacherMatches: ParentTeacherMatch[];
  loadAdminData: () => Promise<void>;
  addSchoolUser: (data: { name: string; role: 'parent' | 'teacher'; email: string; password: string; phone?: string; badgeText?: string }) => Promise<void>;
  setUserPassword: (id: string, password: string) => Promise<void>;
  deleteSchoolUser: (id: string) => Promise<void>;
  resetUserPassword: (id: string) => Promise<void>;
  createSchoolClass: (name: string, grade: string) => Promise<void>;
  deleteSchoolClass: (id: string) => Promise<void>;
  matchParentToTeacher: (parentId: string, teacherId: string, studentId: string) => Promise<void>;

  toastMessage: string | null;
  clearToast: () => void;
  showInactivityWarning: boolean;
  resetInactivityTimer: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150';

// ─── Utility helpers (defined outside component so they never cause closure issues) ───
function formatTimestamp(ts: string): string {
  if (!ts) return '';
  const d = new Date(ts);
  if (isNaN(d.getTime())) return ts;
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return d.toLocaleDateString();
}

function timeStr(t: string): string {
  if (!t) return '';
  const parts = t.split(':');
  const h = parseInt(parts[0], 10);
  const m = parts[1] || '00';
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${m} ${ampm}`;
}

function normalizeUser(raw: any): UserProfile {
  return {
    id: raw.id,
    name: raw.name,
    role: raw.role,
    email: raw.email,
    avatar: raw.avatar || DEFAULT_AVATAR,
    badgeText: raw.badgeText || raw.badge_text || '',
    associatedStudentId: raw.associatedStudentId || raw.associated_student_id || undefined,
    classrooms: raw.classrooms || undefined,
  };
}

function mapStudent(s: any): Student {
  return {
    id: s.id, name: s.name,
    grade: s.grade || undefined,
    rollNumber: s.roll_number || '',
    classId: s.class_id || undefined,
    avatar: s.avatar || DEFAULT_AVATAR,
    attendanceRate: Number(s.attendance_rate || 0),
    gpa: Number(s.gpa || 0),
    dateOfBirth: s.date_of_birth || undefined,
    gender: s.gender || undefined,
    address: s.address || undefined,
    nationality: s.nationality || undefined,
    bloodGroup: s.blood_group || undefined,
    religion: s.religion || undefined,
    admissionDate: s.admission_date || undefined,
    emergencyContactName: s.emergency_contact_name || undefined,
    emergencyContactPhone: s.emergency_contact_phone || undefined,
    medicalNotes: s.medical_notes || undefined,
    parentName: s.parent_name || '',
    parentEmail: s.parent_email || '',
    parentPhone: s.parent_phone || '',
  };
}

function mapThread(t: any, _userId: string): ChatThread {
  return {
    id: t.id,
    participantId: t.other_id || '',
    participantName: t.other_name || 'User',
    participantRole: (t.other_role || 'teacher') as Role,
    participantAvatar: t.other_avatar || DEFAULT_AVATAR,
    subject: t.subject || '',
    lastMessage: t.last_message || '',
    lastTimestamp: t.last_timestamp ? formatTimestamp(t.last_timestamp) : '',
    unreadCount: t.unread_count || 0,
  };
}

function mapMessage(m: any): Message {
  return {
    id: m.id,
    senderId: m.sender_id,
    senderName: m.sender_name || 'User',
    senderRole: (m.sender_role || 'teacher') as Role,
    senderAvatar: m.sender_avatar || DEFAULT_AVATAR,
    receiverId: m.receiver_id,
    content: m.content,
    timestamp: m.created_at ? formatTimestamp(m.created_at) : 'Just now',
    unread: !m.is_read,
  };
}

// ─── Provider ───────────────────────────────────────────────────────────────────
export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRoleState] = useState<Role>('parent');
  const [user, setUser] = useState<UserProfile>({
    id: '', name: '', role: 'parent', email: '', avatar: DEFAULT_AVATAR, badgeText: '',
  });
  const [currentTab, setCurrentTab] = useState<TabType>('dashboard');
  const [loginError, setLoginError] = useState<string | null>(null);

  const [students, setStudents] = useState<Student[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [exams, setExams] = useState<ExamResult[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [timetable, setTimetable] = useState<TimetableSlot[]>([]);
  const [schoolUsers, setSchoolUsers] = useState<SchoolUser[]>([]);
  const [schoolClasses, setSchoolClasses] = useState<SchoolClass[]>([]);
  const [parentTeacherMatches, setParentTeacherMatches] = useState<ParentTeacherMatch[]>([]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showInactivityWarning, setShowInactivityWarning] = useState(false);

  const triggerToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 5000);
  }, []);

  const clearToast = useCallback(() => setToastMessage(null), []);

  // ─── Load admin data ──────────────────────────────────────────────────────
  const loadAdminDataFn = useCallback(async () => {
    try {
      const [usersData, classesData, matchesData] = await Promise.all([
        api.apiUsers.getAll(),
        api.apiAdmin.getClasses(),
        api.apiAdmin.getMatches(),
      ]);
      setSchoolUsers(usersData.map((u: any): SchoolUser => ({
        id: u.id, name: u.name, role: u.role, email: u.email, password: '',
        avatar: u.avatar || DEFAULT_AVATAR, badgeText: u.badge_text || '',
        associatedStudentId: u.associated_student_id, matchedTeacherId: u.matched_teacher_id,
      })));
      setSchoolClasses(classesData.map((c: any): SchoolClass => ({
        id: c.id, name: c.name, grade: c.grade || '', teacherId: c.teacher_id,
        studentCount: Number(c.student_count || 0), createdAt: c.created_at?.split('T')[0] || '',
      })));
      setParentTeacherMatches(matchesData.map((m: any): ParentTeacherMatch => ({
        parentId: m.parent_id, teacherId: m.teacher_id, studentId: m.student_id,
        relationship: m.relationship || 'Parent / Guardian',
      })));
    } catch (err: any) { console.error('Failed to load admin data:', err.message); }
  }, []);

  // ─── Load exams ───────────────────────────────────────────────────────────
  const loadExamsFn = useCallback(async (studentId?: string) => {
    try {
      const data = await api.apiExams.getAll(studentId);
      setExams(data.map((e: any): ExamResult => ({
        id: e.id, studentId: e.student_id, subject: e.subject, examName: e.exam_name,
        score: Number(e.score), maxScore: Number(e.max_score || 100), date: e.exam_date,
        classAverage: Number(e.class_average || 0), grade: e.grade || '', feedback: e.feedback || '',
      })));
    } catch (err: any) { console.error('Failed to load exams:', err.message); }
  }, []);

  // ─── Load thread messages ────────────────────────────────────────────────
  const loadThreadMessages = useCallback(async (threadId: string) => {
    if (!threadId) return;
    try {
      const data = await api.apiMessages.getThreadMessages(threadId);
      setMessages(prev => ({ ...prev, [threadId]: data.map(mapMessage) }));
    } catch (err: any) { console.error('Failed to load messages:', err.message); }
  }, []);

  // ─── Load all data ───────────────────────────────────────────────────────
  const loadAllData = useCallback(async (userRole: Role, uid: string, associatedStudentId?: string) => {
    try {
      // Students
      const studentsData = await api.apiStudents.getAll();
      setStudents(studentsData.map(mapStudent));

      // Notifications
      const notifData = await api.apiAdmin.getNotifications();
      setNotifications(notifData.map((n: any): NotificationItem => ({
        id: n.id, title: n.title, message: n.message,
        timestamp: formatTimestamp(n.created_at), read: Boolean(n.is_read),
        type: n.type || 'alert', targetRole: n.target_role,
      })));

      // Assignments
      const asnData = await api.apiAssignments.getAll();
      setAssignments(asnData.map((a: any): Assignment => ({
        id: a.id, title: a.title, subject: a.subject, classGroup: a.class_group || '',
        dueDate: a.due_date, description: a.description, totalPoints: Number(a.total_points),
        status: a.status, studentSubmission: a.student_submission || undefined,
        submissionDate: a.submission_date || undefined,
        studentScore: a.student_score != null ? Number(a.student_score) : undefined,
        teacherFeedback: a.teacher_feedback || undefined,
      })));

      // Attendance
      const attData = await api.apiAttendance.getAll(associatedStudentId);
      setAttendance(attData.map((a: any): AttendanceRecord => ({
        id: a.id, studentId: a.student_id, studentName: a.student_name,
        date: a.date, status: a.status, remarks: a.remarks || undefined,
        notifiedParent: Boolean(a.notified_parent),
      })));

      // Exams
      await loadExamsFn(associatedStudentId);

      // Threads — server returns enriched threads with other_id / other_name / other_role
      const threadsData = await api.apiMessages.getThreads();
      const mappedThreads = threadsData.map((t: any) => mapThread(t, uid));
      setThreads(mappedThreads);
      if (mappedThreads.length > 0 && !activeThreadId) {
        setActiveThreadId(mappedThreads[0].id);
      }

      // Announcements
      const annData = await api.apiAnnouncements.getAll();
      setAnnouncements(annData.map((a: any): Announcement => ({
        id: a.id, title: a.title, content: a.content,
        date: a.created_at?.split('T')[0] || '', author: a.author || '',
        category: a.category || 'General', priority: a.priority || 'medium',
        targetAudience: a.target_audience ? a.target_audience.split(',') : ['all'],
      })));

      // Timetable
      const ttData = await api.apiAdmin.getTimetable();
      setTimetable(ttData.map((t: any): TimetableSlot => ({
        id: t.id, day: t.day_of_week, startTime: timeStr(t.start_time),
        endTime: timeStr(t.end_time), subject: t.subject,
        teacherId: t.teacher_id || undefined, teacher: t.teacher_name || '',
        room: t.room || '', classId: t.class_id || undefined,
        classGroup: t.class_name || t.class_group || '',
      })));

      // Admin data
      if (userRole === 'admin') await loadAdminDataFn();

    } catch (err: any) {
      console.error('Failed to load data:', err.message);
      triggerToast('⚠️ Could not connect to the server.');
    }
  }, [loadExamsFn, loadAdminDataFn, activeThreadId, triggerToast]);

  // ─── Session restore on page refresh ────────────────────────────────────
  useEffect(() => {
    const restore = async () => {
      const token = api.getAuthToken();
      if (!token || isAuthenticated) return;
      try {
        const profile = await api.apiAuth.profile();
        const restored = normalizeUser(profile.user);
        setUser(restored);
        setRoleState(restored.role);
        setLoginError(null);
        connectSocket();
        await loadAllData(restored.role, restored.id, restored.associatedStudentId);
        setIsAuthenticated(true);
      } catch {
        api.clearAuth();
        disconnectSocket();
      }
    };
    restore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Socket.IO real-time listeners ──────────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated) return;
    onSocketMessage((msg: any) => {
      const newMsg = mapMessage(msg);
      setMessages(prev => ({
        ...prev,
        [msg.thread_id]: [...(prev[msg.thread_id] || []), newMsg],
      }));
      setThreads(prev => prev.map(t =>
        t.id === msg.thread_id ? { ...t, lastMessage: msg.content, lastTimestamp: 'Just now' } : t
      ));
    });
    onSocketNotification((notif: any) => {
      setNotifications(prev => [{
        id: notif.id || `notif_${Date.now()}`, title: notif.title,
        message: notif.message, timestamp: 'Just now',
        read: false, type: notif.type || 'alert', targetRole: notif.targetRole || 'all',
      }, ...prev]);
      triggerToast(`🔔 ${notif.title}`);
    });
  }, [isAuthenticated, triggerToast]);

  // ─── Inactivity auto-logout ──────────────────────────────────────────────
  const INACTIVITY_LIMIT = 60 * 60 * 1000;
  const WARNING_BEFORE = 60 * 1000;
  const inactivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warningTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetInactivityTimer = useCallback(() => {
    if (!isAuthenticated) return;
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    if (warningTimer.current) clearTimeout(warningTimer.current);
    setShowInactivityWarning(false);

    warningTimer.current = setTimeout(() => {
      setShowInactivityWarning(true);
      triggerToast('⚠️ You will be logged out in 1 minute due to inactivity.');
    }, INACTIVITY_LIMIT - WARNING_BEFORE);

    inactivityTimer.current = setTimeout(() => {
      setShowInactivityWarning(false);
      api.clearAuth();
      disconnectSocket();
      setIsAuthenticated(false);
      setLoginError(null);
      setCurrentTab('dashboard');
      setStudents([]); setNotifications([]); setThreads([]); setMessages({});
      setExams([]); setAssignments([]); setAttendance([]); setAnnouncements([]);
      setTimetable([]); setSchoolUsers([]); setSchoolClasses([]); setParentTeacherMatches([]);
      setToastMessage('🔒 Session expired due to 1 hour of inactivity.');
    }, INACTIVITY_LIMIT);
  }, [isAuthenticated, triggerToast]);

  useEffect(() => {
    if (!isAuthenticated) {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
      if (warningTimer.current) clearTimeout(warningTimer.current);
      setShowInactivityWarning(false);
      return;
    }
    const EVENTS = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'];
    EVENTS.forEach(e => window.addEventListener(e, resetInactivityTimer, { passive: true }));
    resetInactivityTimer();
    return () => {
      EVENTS.forEach(e => window.removeEventListener(e, resetInactivityTimer));
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
      if (warningTimer.current) clearTimeout(warningTimer.current);
    };
  }, [isAuthenticated, resetInactivityTimer]);

  // ─── Login / Logout ──────────────────────────────────────────────────────
  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    try {
      const data = await api.apiAuth.login(credentials.email, credentials.password, credentials.role);
      const loggedInUser = normalizeUser(data.user);
      api.setAuthToken(data.token);
      setUser(loggedInUser);
      setRoleState(loggedInUser.role);
      setLoginError(null);
      setCurrentTab('dashboard');
      connectSocket();
      await loadAllData(loggedInUser.role, loggedInUser.id, loggedInUser.associatedStudentId);
      setIsAuthenticated(true);
      triggerToast(`Welcome to Bosei, ${loggedInUser.name}!`);
      return true;
    } catch (err: any) {
      setLoginError(err.message || 'Login failed. Check your credentials.');
      return false;
    }
  };

  const logout = useCallback(() => {
    api.clearAuth();
    disconnectSocket();
    setIsAuthenticated(false);
    setLoginError(null);
    setCurrentTab('dashboard');
    setStudents([]); setNotifications([]); setThreads([]); setMessages({});
    setExams([]); setAssignments([]); setAttendance([]); setAnnouncements([]);
    setTimetable([]); setSchoolUsers([]); setSchoolClasses([]); setParentTeacherMatches([]);
    triggerToast('Logged out successfully.');
  }, [triggerToast]);

  // ─── Notifications ───────────────────────────────────────────────────────
  const markNotificationRead = async (id: string) => {
    try {
      await api.apiAdmin.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (err: any) { console.error(err.message); }
  };

  const markAllNotificationsRead = async () => {
    try {
      await api.apiAdmin.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      triggerToast('All notifications marked as read.');
    } catch (err: any) { console.error(err.message); }
  };

  // ─── Messages ────────────────────────────────────────────────────────────
  const sendMessage = async (threadId: string, content: string) => {
    if (!content.trim()) return;
    try {
      const msgData = await api.apiMessages.sendMessage(threadId, content.trim());
      setMessages(prev => ({
        ...prev,
        [threadId]: [...(prev[threadId] || []), mapMessage(msgData)],
      }));
      setThreads(prev => prev.map(t =>
        t.id === threadId ? { ...t, lastMessage: content.trim(), lastTimestamp: 'Just now' } : t
      ));
    } catch (err: any) { triggerToast('Failed to send message: ' + err.message); }
  };

  const startNewThread = async (participantId: string, subject: string, initialMessage: string) => {
    try {
      const data = await api.apiMessages.createThread({
        participant_id: participantId, subject, initial_message: initialMessage,
      });
      if (data.existing) {
        setActiveThreadId(data.threadId);
        await loadThreadMessages(data.threadId);
        return;
      }
      const threadsData = await api.apiMessages.getThreads();
      setThreads(threadsData.map((t: any) => mapThread(t, user.id)));
      setActiveThreadId(data.threadId);
      await loadThreadMessages(data.threadId);
      triggerToast('New discussion thread started.');
    } catch (err: any) { triggerToast('Failed to create thread: ' + err.message); }
  };

  // ─── Exams ───────────────────────────────────────────────────────────────
  const addExamResult = async (exam: Omit<ExamResult, 'id'>) => {
    try {
      const data = await api.apiExams.create({
        student_id: exam.studentId, subject: exam.subject, exam_name: exam.examName,
        score: exam.score, max_score: exam.maxScore, exam_date: exam.date,
        class_average: exam.classAverage, grade: exam.grade, feedback: exam.feedback,
      });
      const mapped: ExamResult = {
        id: data.id, studentId: data.student_id, subject: data.subject, examName: data.exam_name,
        score: Number(data.score), maxScore: Number(data.max_score || 100), date: data.exam_date,
        classAverage: Number(data.class_average || 0), grade: data.grade || '', feedback: data.feedback || '',
      };
      setExams(prev => [mapped, ...prev]);
      triggerToast('Grade posted and parent notified!');
    } catch (err: any) { triggerToast('Failed to post grade: ' + err.message); }
  };

  // ─── Assignments ─────────────────────────────────────────────────────────
  const submitAssignment = async (id: string, file: File) => {
    try {
      await api.apiAssignments.submit(id, file);
      setAssignments(prev => prev.map(a =>
        a.id === id ? { ...a, status: 'submitted' as const, studentSubmission: file.name, submissionDate: new Date().toISOString().split('T')[0] } : a
      ));
      triggerToast('Assignment submitted successfully!');
    } catch (err: any) { triggerToast('Failed to submit: ' + err.message); }
  };

  const gradeAssignment = async (id: string, score: number, feedback: string) => {
    try {
      await api.apiAssignments.grade(id, score, feedback);
      setAssignments(prev => prev.map(a =>
        a.id === id ? { ...a, status: 'graded' as const, studentScore: score, teacherFeedback: feedback } : a
      ));
      triggerToast('Assignment graded!');
    } catch (err: any) { triggerToast('Failed to grade: ' + err.message); }
  };

  const createAssignment = async (newAsn: Omit<Assignment, 'id' | 'status'>) => {
    try {
      const data = await api.apiAssignments.create({
        title: newAsn.title, subject: newAsn.subject, class_group: newAsn.classGroup,
        description: newAsn.description, due_date: newAsn.dueDate, total_points: newAsn.totalPoints,
      });
      const mapped: Assignment = {
        id: data.id, title: data.title, subject: data.subject, classGroup: data.class_group || newAsn.classGroup,
        dueDate: data.due_date || newAsn.dueDate, description: data.description || newAsn.description,
        totalPoints: Number(data.total_points || newAsn.totalPoints), status: 'pending',
      };
      setAssignments(prev => [mapped, ...prev]);
      triggerToast(`Assignment "${mapped.title}" published!`);
    } catch (err: any) { triggerToast('Failed to create assignment: ' + err.message); }
  };

  // ─── Attendance ──────────────────────────────────────────────────────────
  const recordAttendance = async (studentId: string, status: 'present' | 'absent' | 'late' | 'excused', remarks?: string) => {
    const student = students.find(s => s.id === studentId);
    const studentName = student?.name || 'Unknown';
    try {
      const data = await api.apiAttendance.record({ student_id: studentId, student_name: studentName, status, remarks });
      setAttendance(prev => [{
        id: data.id, studentId: data.student_id, studentName: data.student_name,
        date: data.date, status: data.status, remarks: data.remarks || undefined,
        notifiedParent: Boolean(data.notified_parent),
      }, ...prev]);
      if (status === 'absent' || status === 'late') {
        triggerToast(`⚠️ Real-time alert sent to ${studentName}'s parent!`);
      } else {
        triggerToast(`Attendance recorded: ${studentName} is ${status}.`);
      }
    } catch (err: any) {
      if (err.message?.includes('already been marked')) {
        triggerToast(`⚠️ ${err.message}`);
      } else {
        triggerToast('Failed to record attendance: ' + err.message);
      }
    }
  };

  const updateAttendance = async (id: string, status: 'present' | 'absent' | 'late' | 'excused', remarks?: string) => {
    try {
      await api.apiAttendance.update(id, { status, remarks });
      setAttendance(prev => prev.map(a =>
        a.id === id ? { ...a, status, remarks: remarks || a.remarks, notifiedParent: status === 'absent' || status === 'late' } : a
      ));
      triggerToast(`Attendance updated to: ${status}.`);
    } catch (err: any) { triggerToast('Failed to update attendance: ' + err.message); }
  };

  // ─── Announcements ───────────────────────────────────────────────────────
  const createAnnouncement = async (ann: Omit<Announcement, 'id' | 'date' | 'author'>) => {
    try {
      const data = await api.apiAnnouncements.create({
        title: ann.title, content: ann.content, category: ann.category,
        priority: ann.priority, target_audience: ann.targetAudience?.join(','),
      });
      const mapped: Announcement = {
        id: data.id, title: data.title, content: data.content,
        category: data.category || ann.category, priority: data.priority || ann.priority,
        date: new Date().toISOString().split('T')[0], author: user.name,
        targetAudience: ann.targetAudience || [],
      };
      setAnnouncements(prev => [mapped, ...prev]);
      triggerToast('Announcement broadcasted!');
    } catch (err: any) { triggerToast('Failed to create announcement: ' + err.message); }
  };

  // ─── Admin operations ────────────────────────────────────────────────────
  const addSchoolUser = async (data: { name: string; role: 'parent' | 'teacher'; email: string; password: string; phone?: string; badgeText?: string }) => {
    try {
      const res = await api.apiUsers.create({
        name: data.name, role: data.role, email: data.email,
        phone: data.phone, password: data.password, badge_text: data.badgeText,
      });
      setSchoolUsers(prev => [...prev, {
        id: res.id, name: res.name, role: res.role, email: res.email, password: res.password || '',
        avatar: DEFAULT_AVATAR, badgeText: data.badgeText || (data.role === 'teacher' ? 'Faculty Member' : 'Parent / Guardian'),
      }]);
      triggerToast(`New ${data.role} "${res.name}" added.`);
    } catch (err: any) { triggerToast('Failed to add user: ' + err.message); }
  };

  const deleteSchoolUser = async (id: string) => {
    try {
      await api.apiUsers.delete(id);
      setSchoolUsers(prev => prev.filter(u => u.id !== id));
      triggerToast('User removed.');
    } catch (err: any) { triggerToast('Failed to delete user: ' + err.message); }
  };

  const setUserPassword = async (id: string, password: string) => {
    try {
      await api.apiUsers.setPassword(id, password);
      triggerToast('Password updated successfully.');
    } catch (err: any) { triggerToast('Failed to set password: ' + err.message); }
  };

  const resetUserPassword = async (id: string) => {
    try {
      const res = await api.apiUsers.resetPassword(id);
      triggerToast(`Password reset to: ${res.password}`);
    } catch (err: any) { triggerToast('Failed to reset password: ' + err.message); }
  };

  const createSchoolClass = async (name: string, _grade: string) => {
    try {
      const res = await api.apiAdmin.createClass({ name });
      setSchoolClasses(prev => [...prev, { id: res.id, name: res.name, grade: '', studentCount: 0, createdAt: new Date().toISOString().split('T')[0] }]);
      triggerToast(`Class "${name}" created!`);
    } catch (err: any) { triggerToast('Failed to create class: ' + err.message); }
  };

  const deleteSchoolClass = async (id: string) => {
    try {
      await api.apiAdmin.deleteClass(id);
      setSchoolClasses(prev => prev.filter(c => c.id !== id));
      triggerToast('Class deleted.');
    } catch (err: any) { triggerToast('Failed to delete class: ' + err.message); }
  };

  const matchParentToTeacher = async (parentId: string, teacherId: string, studentId: string) => {
    try {
      await api.apiAdmin.createMatch({ parent_id: parentId, teacher_id: teacherId, student_id: studentId });
      setParentTeacherMatches(prev => [...prev, { parentId, teacherId, studentId, relationship: 'Parent / Guardian' }]);
      triggerToast('Parent matched to teacher!');
    } catch (err: any) { triggerToast('Failed to create match: ' + err.message); }
  };

  const createTimetableSlot = async (slot: Omit<TimetableSlot, 'id'>) => {
    try {
      const res = await api.apiAdmin.createTimetableSlot({
        day_of_week: slot.day, start_time: slot.startTime, end_time: slot.endTime,
        subject: slot.subject, teacher_id: slot.teacherId, room: slot.room,
        class_id: slot.classId, class_name: slot.classGroup,
      });
      const mapped: TimetableSlot = {
        id: res.id, day: res.day_of_week, startTime: timeStr(res.start_time),
        endTime: timeStr(res.end_time), subject: res.subject,
        teacherId: res.teacher_id || undefined, teacher: res.teacher_name || '',
        room: res.room || '', classId: res.class_id || undefined,
        classGroup: res.class_name || res.class_group || '',
      };
      setTimetable(prev => [...prev, mapped]);
      triggerToast('Timetable slot added.');
    } catch (err: any) { triggerToast('Failed to add slot: ' + err.message); }
  };

  const deleteTimetableSlot = async (id: string) => {
    try {
      await api.apiAdmin.deleteTimetableSlot(id);
      setTimetable(prev => prev.filter(t => t.id !== id));
      triggerToast('Timetable slot removed.');
    } catch (err: any) { triggerToast('Failed to remove slot: ' + err.message); }
  };

  const admitStudent = async (data: {
    name: string; rollNumber?: string; classId?: string;
    dateOfBirth?: string; gender?: string; address?: string; nationality?: string;
    bloodGroup?: string; religion?: string; admissionDate?: string;
    emergencyContactName?: string; emergencyContactPhone?: string; medicalNotes?: string;
    parentName?: string; parentEmail?: string; parentPhone?: string;
    loginEmail?: string; loginPassword?: string;
  }): Promise<any> => {
    try {
      const res = await api.apiStudents.create({
        name: data.name, roll_number: data.rollNumber, class_id: data.classId,
        date_of_birth: data.dateOfBirth, gender: data.gender, address: data.address,
        nationality: data.nationality, blood_group: data.bloodGroup, religion: data.religion,
        admission_date: data.admissionDate, emergency_contact_name: data.emergencyContactName,
        emergency_contact_phone: data.emergencyContactPhone, medical_notes: data.medicalNotes,
        parent_name: data.parentName, parent_email: data.parentEmail, parent_phone: data.parentPhone,
      });
      setStudents(prev => [...prev, mapStudent(res)]);
      if (data.classId) await loadAdminDataFn();
      triggerToast(`${data.name} admitted. Login: ${res.login_email} / ${res.login_password_plain}`);
      return res;
    } catch (err: any) {
      triggerToast('Failed to admit student: ' + err.message);
    }
  };

  // ─── Load-alias helpers ───────────────────────────────────────────────────
  const loadStudents = useCallback(async () => {
    const data = await api.apiStudents.getAll();
    setStudents(data.map(mapStudent));
  }, []);

  const loadNotifications = useCallback(async () => {
    const data = await api.apiAdmin.getNotifications();
    setNotifications(data.map((n: any) => ({
      id: n.id, title: n.title, message: n.message, timestamp: formatTimestamp(n.created_at),
      read: Boolean(n.is_read), type: n.type || 'alert', targetRole: n.target_role,
    })));
  }, []);

  const loadThreads = useCallback(async () => {
    const data = await api.apiMessages.getThreads();
    setThreads(data.map((t: any) => mapThread(t, user.id)));
  }, [user.id]);

  const loadAssignments = useCallback(async () => {
    const data = await api.apiAssignments.getAll();
    setAssignments(data.map((a: any) => ({
      id: a.id, title: a.title, subject: a.subject, classGroup: a.class_group || '',
      dueDate: a.due_date, description: a.description, totalPoints: Number(a.total_points),
      status: a.status, studentSubmission: a.student_submission || undefined,
      submissionDate: a.submission_date || undefined,
      studentScore: a.student_score != null ? Number(a.student_score) : undefined,
      teacherFeedback: a.teacher_feedback || undefined,
    })));
  }, []);

  const loadAttendance = useCallback(async () => {
    const data = await api.apiAttendance.getAll();
    setAttendance(data.map((a: any) => ({
      id: a.id, studentId: a.student_id, studentName: a.student_name,
      date: a.date, status: a.status, remarks: a.remarks || undefined,
      notifiedParent: Boolean(a.notified_parent),
    })));
  }, []);

  const loadAnnouncements = useCallback(async () => {
    const data = await api.apiAnnouncements.getAll();
    setAnnouncements(data.map((a: any) => ({
      id: a.id, title: a.title, content: a.content,
      date: a.created_at?.split('T')[0] || '', author: a.author || '',
      category: a.category || 'General', priority: a.priority || 'medium',
      targetAudience: a.target_audience ? a.target_audience.split(',') : ['all'],
    })));
  }, []);

  const loadTimetable = useCallback(async () => {
    const data = await api.apiAdmin.getTimetable();
    setTimetable(data.map((t: any) => ({
      id: t.id, day: t.day_of_week, startTime: timeStr(t.start_time), endTime: timeStr(t.end_time),
      subject: t.subject, teacherId: t.teacher_id || undefined, teacher: t.teacher_name || '',
      room: t.room || '', classId: t.class_id || undefined, classGroup: t.class_name || t.class_group || '',
    })));
  }, []);

  const loadAdminData = useCallback(async () => { await loadAdminDataFn(); }, [loadAdminDataFn]);

  return (
    <AppContext.Provider value={{
      role, setRole: setRoleState, user, currentTab, setCurrentTab,
      isAuthenticated, login, logout, loginError,
      students, loadStudents, admitStudent,
      notifications, loadNotifications, markNotificationRead, markAllNotificationsRead,
      threads, loadThreads, activeThreadId, setActiveThreadId,
      messages, loadThreadMessages, sendMessage, startNewThread,
      exams, loadExams: loadExamsFn, addExamResult,
      assignments, loadAssignments, submitAssignment, gradeAssignment, createAssignment,
      attendance, loadAttendance, recordAttendance, updateAttendance,
      announcements, loadAnnouncements, createAnnouncement,
      timetable, loadTimetable, createTimetableSlot, deleteTimetableSlot,
      schoolUsers, schoolClasses, parentTeacherMatches, loadAdminData,
      addSchoolUser, setUserPassword, deleteSchoolUser, resetUserPassword,
      createSchoolClass, deleteSchoolClass, matchParentToTeacher,
      toastMessage, clearToast,
      showInactivityWarning, resetInactivityTimer,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
