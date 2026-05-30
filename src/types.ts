export type Role = 'parent' | 'teacher' | 'student' | 'admin';

export interface LoginCredentials {
  email: string;
  password: string;
  role: Role;
}

export interface SchoolClass {
  id: string;
  name: string;           // e.g. "Grade 10A", "Grade 11B"
  grade: string;
  teacherId?: string;
  studentCount: number;
  createdAt: string;
}

export interface ParentTeacherMatch {
  parentId: string;
  teacherId: string;
  studentId: string;
  relationship: string;   // e.g. "Leo Chen's Mother"
}

export interface SchoolUser {
  id: string;
  name: string;
  role: 'parent' | 'teacher';
  email: string;
  password: string;       // For demo purposes only
  avatar: string;
  badgeText: string;
  associatedStudentId?: string;
  classrooms?: string[];
  matchedTeacherId?: string; // For parents
  matchedParentIds?: string[]; // For teachers
}

export interface UserProfile {
  id: string;
  name: string;
  role: Role;
  email: string;
  avatar: string;
  badgeText: string;
  associatedStudentId?: string; // For parents
  classrooms?: string[]; // For teachers
}

export interface Student {
  id: string;
  name: string;
  grade?: string;
  rollNumber: string;
  classId?: string;
  avatar: string;
  attendanceRate: number;
  gpa: number;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  nationality?: string;
  bloodGroup?: string;
  religion?: string;
  admissionDate?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  medicalNotes?: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'alert' | 'message' | 'attendance' | 'grade' | 'fee' | 'announcement';
  targetRole?: Role | 'all';
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: Role;
  senderAvatar: string;
  receiverId: string;
  content: string;
  timestamp: string;
  unread: boolean;
}

export interface ChatThread {
  id: string;
  participantId: string;
  participantName: string;
  participantRole: Role;
  participantAvatar: string;
  subject: string;
  lastMessage: string;
  lastTimestamp: string;
  unreadCount: number;
  studentName?: string;
}

export interface ExamResult {
  id: string;
  studentId: string;
  subject: string;
  examName: string;
  score: number;
  maxScore: number;
  date: string;
  classAverage: number;
  grade: string;
  feedback: string;
}

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  classGroup: string;
  dueDate: string;
  description: string;
  totalPoints: number;
  status: 'pending' | 'submitted' | 'graded';
  studentScore?: number;
  studentSubmission?: string;
  submissionDate?: string;
  teacherFeedback?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  remarks?: string;
  notifiedParent: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
  category: 'General' | 'Emergency' | 'Event' | 'Academic' | 'Exam';
  priority: 'low' | 'medium' | 'high';
  targetAudience: ('parent' | 'teacher' | 'student' | 'admin')[];
}

export interface TimetableSlot {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  startTime: string;
  endTime: string;
  subject: string;
  teacherId?: string;
  teacher: string;
  room?: string;
  classId?: string;
  classGroup: string;
}

export interface FeeInvoice {
  id: string;
  title: string;
  amount: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue';
  category: 'Tuition' | 'Transport' | 'Library & Lab' | 'Extracurricular';
  paidDate?: string;
  paymentMethod?: string;
  receiptNumber?: string;
}
