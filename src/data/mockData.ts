import { 
  UserProfile, 
  Student, 
  NotificationItem, 
  ChatThread, 
  Message, 
  ExamResult, 
  Assignment, 
  AttendanceRecord, 
  Announcement, 
  TimetableSlot, 
  FeeInvoice 
} from '../types';

export const PROFILES: Record<string, UserProfile> = {
  parent: {
    id: 'usr_parent_1',
    name: 'Sarah Chen',
    role: 'parent',
    email: 'sarah.chen@innovate.net',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
    badgeText: 'Parent of Leo Chen (Grade 10A)',
    associatedStudentId: 'STU-202601'
  },
  teacher: {
    id: 'usr_teacher_1',
    name: 'Mr. David Miller',
    role: 'teacher',
    email: 'd.miller@boseischools.edu',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    badgeText: 'Senior Physics & Math Lead | Grade 10 Homeroom',
    classrooms: ['Grade 10A', 'Grade 10B', 'Grade 11 Advanced']
  },
  student: {
    id: 'usr_student_1',
    name: 'Leo Chen',
    role: 'student',
    email: 'leo.chen@student.boseischools.edu',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150',
    badgeText: 'Grade 10A Student | STEM Club Lead'
  },
  admin: {
    id: 'usr_admin_1',
    name: 'Dr. Elena Rostova',
    role: 'admin',
    email: 'e.rostova@boseischools.edu',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150',
    badgeText: 'Vice Principal & Operations Director'
  }
};

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'STU-202601',
    name: 'Leo Chen',
    grade: '10A',
    rollNumber: '10A-04',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150',
    attendanceRate: 95.5,
    gpa: 3.85,
    parentName: 'Sarah Chen',
    parentEmail: 'sarah.chen@innovate.net',
    parentPhone: '+1 (555) 234-5678'
  },
  {
    id: 'STU-202602',
    name: 'Maya Patel',
    grade: '10A',
    rollNumber: '10A-09',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150',
    attendanceRate: 98.2,
    gpa: 3.96,
    parentName: 'Raj Patel',
    parentEmail: 'raj.patel@techcorp.com',
    parentPhone: '+1 (555) 876-5432'
  },
  {
    id: 'STU-202603',
    name: 'Marcus Johnson',
    grade: '10A',
    rollNumber: '10A-12',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    attendanceRate: 88.0,
    gpa: 3.32,
    parentName: 'Linda Johnson',
    parentEmail: 'linda.j@mailservice.org',
    parentPhone: '+1 (555) 345-6789'
  },
  {
    id: 'STU-202604',
    name: 'Sophia Williams',
    grade: '10A',
    rollNumber: '10A-18',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    attendanceRate: 96.0,
    gpa: 3.75,
    parentName: 'George Williams',
    parentEmail: 'g.williams@enterprise.com',
    parentPhone: '+1 (555) 901-2345'
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_1',
    title: 'Attendance Alert: Absence Noted',
    message: "Leo Chen was recorded as Absent in 1st Period Physics. Click here to view details or send an excuse note.",
    timestamp: '10 mins ago',
    read: false,
    type: 'attendance',
    targetRole: 'parent'
  },
  {
    id: 'notif_2',
    title: 'New Grade Posted: Advanced Physics Quiz',
    message: 'Teacher Mr. David Miller graded the Kinematics Midterm Quiz. Leo Chen scored 92/100 (Class Avg: 81.5).',
    timestamp: '1 hour ago',
    read: false,
    type: 'grade',
    targetRole: 'parent'
  },
  {
    id: 'notif_3',
    title: 'New Homework Assigned',
    message: 'Advanced Calculus Assignment #4 due this Friday at 11:59 PM.',
    timestamp: '2 hours ago',
    read: true,
    type: 'alert',
    targetRole: 'student'
  },
  {
    id: 'notif_4',
    title: 'Emergency Notice: Winter Storm Schedule',
    message: 'All afternoon club activities are cancelled today due to forecasted icy conditions. Buses will depart at 2:30 PM.',
    timestamp: '3 hours ago',
    read: false,
    type: 'announcement',
    targetRole: 'all'
  },
  {
    id: 'notif_5',
    title: 'Fee Reminder: Semester 2 Tuition Due Soon',
    message: 'Your upcoming invoice #INV-2026-03 for $2,850 is due in 5 days. Secure online payment is available.',
    timestamp: '1 day ago',
    read: true,
    type: 'fee',
    targetRole: 'parent'
  }
];

export const INITIAL_THREADS: ChatThread[] = [
  {
    id: 'thread_teacher_parent_1',
    participantId: 'usr_teacher_1',
    participantName: 'Mr. David Miller',
    participantRole: 'teacher',
    participantAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    subject: 'Physics Project & Attendance check',
    lastMessage: 'Hi Sarah, Leo submitted an outstanding project today. His lab performance has been stellar.',
    lastTimestamp: '10:45 AM',
    unreadCount: 1,
    studentName: 'Leo Chen'
  },
  {
    id: 'thread_admin_parent_1',
    participantId: 'usr_admin_1',
    participantName: 'Dr. Elena Rostova',
    participantRole: 'admin',
    participantAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150',
    subject: 'STEM Robotics Equipment Grant',
    lastMessage: 'Thank you for volunteering for the PTA funding committee next Tuesday.',
    lastTimestamp: 'Yesterday',
    unreadCount: 0,
    studentName: 'Leo Chen'
  }
];

export const INITIAL_MESSAGES: Record<string, Message[]> = {
  'thread_teacher_parent_1': [
    {
      id: 'msg_1',
      senderId: 'usr_parent_1',
      senderName: 'Sarah Chen',
      senderRole: 'parent',
      senderAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
      receiverId: 'usr_teacher_1',
      content: 'Hello Mr. Miller, I noticed Leo was marked absent yesterday morning during homeroom. Was there an issue?',
      timestamp: 'Yesterday, 4:15 PM',
      unread: false
    },
    {
      id: 'msg_2',
      senderId: 'usr_teacher_1',
      senderName: 'Mr. David Miller',
      senderRole: 'teacher',
      senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      receiverId: 'usr_parent_1',
      content: 'Hi Sarah! Nothing to worry about. He was helping set up the Science Fair exhibition in the gym during homeroom. I updated his attendance record to Excused School Activity.',
      timestamp: 'Yesterday, 4:40 PM',
      unread: false
    },
    {
      id: 'msg_3',
      senderId: 'usr_parent_1',
      senderName: 'Sarah Chen',
      senderRole: 'parent',
      senderAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
      receiverId: 'usr_teacher_1',
      content: 'That is wonderful to hear! Thank you for the quick clarification. Also, how is his Physics group project progressing?',
      timestamp: 'Today, 9:20 AM',
      unread: false
    },
    {
      id: 'msg_4',
      senderId: 'usr_teacher_1',
      senderName: 'Mr. David Miller',
      senderRole: 'teacher',
      senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      receiverId: 'usr_parent_1',
      content: 'Hi Sarah, Leo submitted an outstanding project today. His lab performance has been stellar. The prototype solar engine worked flawlessly.',
      timestamp: 'Today, 10:45 AM',
      unread: true
    }
  ]
};

export const INITIAL_EXAMS: ExamResult[] = [
  // Leo Chen (STU-202601)
  {
    id: 'exam_1',
    studentId: 'STU-202601',
    subject: 'Physics',
    examName: 'Midterm 1: Dynamics & Energy',
    score: 92,
    maxScore: 100,
    date: '2026-02-10',
    classAverage: 81.5,
    grade: 'A',
    feedback: 'Excellent work on vector calculations and energy conservation theorems. Keep up the precision!'
  },
  {
    id: 'exam_2',
    studentId: 'STU-202601',
    subject: 'Mathematics',
    examName: 'Calculus Trigonometry Test',
    score: 88,
    maxScore: 100,
    date: '2026-02-18',
    classAverage: 76.0,
    grade: 'B+',
    feedback: 'Solid problem solving. Missed minor steps on question 4b regarding integration limits.'
  },
  {
    id: 'exam_3',
    studentId: 'STU-202601',
    subject: 'English Literature',
    examName: 'Shakespeare Analytical Essay',
    score: 95,
    maxScore: 100,
    date: '2026-02-25',
    classAverage: 84.2,
    grade: 'A',
    feedback: 'Brilliant thesis statement and deeply developed counterarguments. Superb vocabulary.'
  },
  {
    id: 'exam_4',
    studentId: 'STU-202601',
    subject: 'Chemistry',
    examName: 'Organic Compounds Quiz',
    score: 90,
    maxScore: 100,
    date: '2026-03-02',
    classAverage: 79.8,
    grade: 'A-',
    feedback: 'Great grasp of functional groups and nomenclature.'
  },

  // Maya Patel (STU-202602)
  { id: 'exam_5', studentId: 'STU-202602', subject: 'Physics', examName: 'Midterm 1: Dynamics & Energy', score: 96, maxScore: 100, date: '2026-02-10', classAverage: 81.5, grade: 'A+', feedback: 'Flawless execution. Top score in the grade.' },
  { id: 'exam_6', studentId: 'STU-202602', subject: 'Mathematics', examName: 'Calculus Trigonometry Test', score: 98, maxScore: 100, date: '2026-02-18', classAverage: 76.0, grade: 'A+', feedback: 'Perfect solutions across all complex integration problems.' },
  { id: 'exam_7', studentId: 'STU-202602', subject: 'English Literature', examName: 'Shakespeare Analytical Essay', score: 94, maxScore: 100, date: '2026-02-25', classAverage: 84.2, grade: 'A', feedback: 'Very insightful character analysis and strong rhetorical structure.' },

  // Marcus Johnson (STU-202603)
  { id: 'exam_8', studentId: 'STU-202603', subject: 'Physics', examName: 'Midterm 1: Dynamics & Energy', score: 78, maxScore: 100, date: '2026-02-10', classAverage: 81.5, grade: 'C+', feedback: 'Needs more practice with free-body diagrams and kinetic equations.' },
  { id: 'exam_9', studentId: 'STU-202603', subject: 'Mathematics', examName: 'Calculus Trigonometry Test', score: 82, maxScore: 100, date: '2026-02-18', classAverage: 76.0, grade: 'B-', feedback: 'Good effort. Review trigonometric identities for better accuracy.' },
  { id: 'exam_10', studentId: 'STU-202603', subject: 'English Literature', examName: 'Shakespeare Analytical Essay', score: 85, maxScore: 100, date: '2026-02-25', classAverage: 84.2, grade: 'B', feedback: 'Clear arguments, though some paragraphs lacked supporting citations.' },

  // Sophia Williams (STU-202604)
  { id: 'exam_11', studentId: 'STU-202604', subject: 'Physics', examName: 'Midterm 1: Dynamics & Energy', score: 89, maxScore: 100, date: '2026-02-10', classAverage: 81.5, grade: 'B+', feedback: 'Solid understanding of core principles. Very neat work.' },
  { id: 'exam_12', studentId: 'STU-202604', subject: 'Mathematics', examName: 'Calculus Trigonometry Test', score: 91, maxScore: 100, date: '2026-02-18', classAverage: 76.0, grade: 'A-', feedback: 'Excellent grasp of limits and derivatives.' },
  { id: 'exam_13', studentId: 'STU-202604', subject: 'English Literature', examName: 'Shakespeare Analytical Essay', score: 92, maxScore: 100, date: '2026-02-25', classAverage: 84.2, grade: 'A-', feedback: 'Beautiful prose and highly original interpretation of the text.' }
];

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: 'asn_1',
    title: 'Thermodynamics Problem Set #3',
    subject: 'Physics',
    classGroup: 'Grade 10A',
    dueDate: '2026-03-20',
    description: 'Solve problems 12 through 28 on page 142. Be sure to show all free-body diagrams and state your thermodynamic assumptions clearly.',
    totalPoints: 50,
    status: 'pending'
  },
  {
    id: 'asn_2',
    title: 'World War II Historical Essay',
    subject: 'History',
    classGroup: 'Grade 10A',
    dueDate: '2026-03-18',
    description: 'Write a 1,500-word analysis on the economic impacts of post-war treaties in Europe. Submit via PDF format.',
    totalPoints: 100,
    status: 'submitted',
    submissionDate: '2026-03-16',
    studentSubmission: 'Leo_Chen_History_Essay_Draft.pdf'
  },
  {
    id: 'asn_3',
    title: 'Derivatives & Limits Lab Assignment',
    subject: 'Mathematics',
    classGroup: 'Grade 10A',
    dueDate: '2026-03-10',
    description: 'Complete the GeoGebra interactive graphing assignment and upload the screenshot summary.',
    totalPoints: 40,
    status: 'graded',
    submissionDate: '2026-03-09',
    studentSubmission: 'Calculus_Lab_Submission_Leo.pdf',
    studentScore: 38,
    teacherFeedback: 'Flawless graph representations. Well done.'
  },
  {
    id: 'asn_4',
    title: 'Cellular Respiration Virtual Lab Report',
    subject: 'Biology',
    classGroup: 'Grade 10A',
    dueDate: '2026-03-25',
    description: 'Record yeast fermentation rates at varying glucose concentrations and plot standard deviation bars.',
    totalPoints: 60,
    status: 'pending'
  }
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'att_1',
    studentId: 'STU-202601',
    studentName: 'Leo Chen',
    date: '2026-03-14',
    status: 'present',
    notifiedParent: false
  },
  {
    id: 'att_2',
    studentId: 'STU-202601',
    studentName: 'Leo Chen',
    date: '2026-03-13',
    status: 'absent',
    remarks: 'Medical leave - Dentist appointment noted by mother',
    notifiedParent: true
  },
  {
    id: 'att_3',
    studentId: 'STU-202601',
    studentName: 'Leo Chen',
    date: '2026-03-12',
    status: 'present',
    notifiedParent: false
  },
  {
    id: 'att_4',
    studentId: 'STU-202601',
    studentName: 'Leo Chen',
    date: '2026-03-11',
    status: 'present',
    notifiedParent: false
  },
  {
    id: 'att_5',
    studentId: 'STU-202601',
    studentName: 'Leo Chen',
    date: '2026-03-10',
    status: 'late',
    remarks: 'Bus delay due to downtown roadwork',
    notifiedParent: true
  },
  // Teacher view records for today for class 10A
  {
    id: 'att_td_1',
    studentId: 'STU-202602',
    studentName: 'Maya Patel',
    date: '2026-03-15',
    status: 'present',
    notifiedParent: false
  },
  {
    id: 'att_td_2',
    studentId: 'STU-202603',
    studentName: 'Marcus Johnson',
    date: '2026-03-15',
    status: 'absent',
    remarks: 'Unexcused morning absence',
    notifiedParent: true
  },
  {
    id: 'att_td_3',
    studentId: 'STU-202604',
    studentName: 'Sophia Williams',
    date: '2026-03-15',
    status: 'present',
    notifiedParent: false
  }
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann_1',
    title: 'Annual Science & Innovation Fair 2026',
    content: 'We are thrilled to invite all parents, students, and community members to the Bosei High Science Fair. Over 120 student projects will be showcased in the Grand Hall. Guest keynote speaker Dr. Aris Thorne from MIT Robotics will address the assembly at 4:00 PM.',
    date: '2026-03-15',
    author: 'Dr. Elena Rostova (Vice Principal)',
    category: 'Event',
    priority: 'high',
    targetAudience: ['parent', 'teacher', 'student', 'admin']
  },
  {
    id: 'ann_2',
    title: 'Urgent: Spring Campus Health & Flu Vaccination Drive',
    content: 'Free seasonal flu booster shots will be available at the campus infirmary next Monday and Tuesday. Parents who wish for their children to participate must digitally sign the consent form under the Administrative Services tab by Friday noon.',
    date: '2026-03-14',
    author: 'Nurse Brenda Higgins',
    category: 'Emergency',
    priority: 'high',
    targetAudience: ['parent', 'teacher']
  },
  {
    id: 'ann_3',
    title: 'Term 2 Final Assessment Schedule Published',
    content: 'The official timetable for Term 2 Final Examinations is now available in the Timetable section. Please note that library hours have been extended until 8:00 PM daily to facilitate quiet group study.',
    date: '2026-03-12',
    author: 'Academic Council',
    category: 'Exam',
    priority: 'medium',
    targetAudience: ['student', 'parent', 'teacher']
  },
  {
    id: 'ann_4',
    title: 'Parent-Teacher Virtual Conference Registration Open',
    content: 'Slots for the upcoming 1-on-1 virtual progress reviews can now be booked directly through the Bosei Messenger interface. Each session is 15 minutes. Ensure you book early to secure your preferred afternoon slots.',
    date: '2026-03-10',
    author: 'Admissions & Relations Office',
    category: 'General',
    priority: 'medium',
    targetAudience: ['parent', 'teacher']
  }
];

export const INITIAL_TIMETABLE: TimetableSlot[] = [
  { id: 'tt_1', day: 'Monday', startTime: '08:30 AM', endTime: '09:25 AM', subject: 'Advanced Physics', teacher: 'Mr. David Miller', room: 'Lab 304', classGroup: 'Grade 10A' },
  { id: 'tt_2', day: 'Monday', startTime: '09:30 AM', endTime: '10:25 AM', subject: 'Calculus & Geometry', teacher: 'Mrs. K. Vance', room: 'Room 201', classGroup: 'Grade 10A' },
  { id: 'tt_3', day: 'Monday', startTime: '10:40 AM', endTime: '11:35 AM', subject: 'World History', teacher: 'Dr. H. Sterling', room: 'Room 114', classGroup: 'Grade 10A' },
  { id: 'tt_4', day: 'Monday', startTime: '11:40 AM', endTime: '12:35 PM', subject: 'English Literature', teacher: 'Ms. A. Montgomery', room: 'Room 205', classGroup: 'Grade 10A' },
  { id: 'tt_5', day: 'Monday', startTime: '01:30 PM', endTime: '02:25 PM', subject: 'Chemistry Lab', teacher: 'Dr. R. Lin', room: 'Lab 308', classGroup: 'Grade 10A' },
  { id: 'tt_6', day: 'Monday', startTime: '02:30 PM', endTime: '03:25 PM', subject: 'Physical Education', teacher: 'Coach T. Baker', room: 'Gymnasium', classGroup: 'Grade 10A' },

  { id: 'tt_7', day: 'Tuesday', startTime: '08:30 AM', endTime: '09:25 AM', subject: 'Computer Science & AI', teacher: 'Mr. S. Wozniak', room: 'Tech Lab 1', classGroup: 'Grade 10A' },
  { id: 'tt_8', day: 'Tuesday', startTime: '09:30 AM', endTime: '10:25 AM', subject: 'Advanced Physics', teacher: 'Mr. David Miller', room: 'Lab 304', classGroup: 'Grade 10A' },
  { id: 'tt_9', day: 'Tuesday', startTime: '10:40 AM', endTime: '11:35 AM', subject: 'Calculus & Geometry', teacher: 'Mrs. K. Vance', room: 'Room 201', classGroup: 'Grade 10A' },
  { id: 'tt_10', day: 'Tuesday', startTime: '11:40 AM', endTime: '12:35 PM', subject: 'Spanish / French Language', teacher: 'Mme. C. Dupont', room: 'Room 108', classGroup: 'Grade 10A' },
  
  { id: 'tt_11', day: 'Wednesday', startTime: '08:30 AM', endTime: '09:25 AM', subject: 'World History', teacher: 'Dr. H. Sterling', room: 'Room 114', classGroup: 'Grade 10A' },
  { id: 'tt_12', day: 'Wednesday', startTime: '09:30 AM', endTime: '10:25 AM', subject: 'Chemistry', teacher: 'Dr. R. Lin', room: 'Lab 308', classGroup: 'Grade 10A' },
  { id: 'tt_13', day: 'Wednesday', startTime: '10:40 AM', endTime: '11:35 AM', subject: 'English Literature', teacher: 'Ms. A. Montgomery', room: 'Room 205', classGroup: 'Grade 10A' },
  { id: 'tt_14', day: 'Wednesday', startTime: '11:40 AM', endTime: '12:35 PM', subject: 'Computer Science & AI', teacher: 'Mr. S. Wozniak', room: 'Tech Lab 1', classGroup: 'Grade 10A' },
  
  { id: 'tt_15', day: 'Thursday', startTime: '08:30 AM', endTime: '09:25 AM', subject: 'Calculus & Geometry', teacher: 'Mrs. K. Vance', room: 'Room 201', classGroup: 'Grade 10A' },
  { id: 'tt_16', day: 'Thursday', startTime: '09:30 AM', endTime: '10:25 AM', subject: 'Advanced Physics (Lab)', teacher: 'Mr. David Miller', room: 'Lab 304', classGroup: 'Grade 10A' },
  { id: 'tt_17', day: 'Thursday', startTime: '10:40 AM', endTime: '11:35 AM', subject: 'Art & Design', teacher: 'Ms. F. Kahlo', room: 'Art Studio B', classGroup: 'Grade 10A' },
  
  { id: 'tt_18', day: 'Friday', startTime: '08:30 AM', endTime: '09:25 AM', subject: 'English Literature Seminars', teacher: 'Ms. A. Montgomery', room: 'Room 205', classGroup: 'Grade 10A' },
  { id: 'tt_19', day: 'Friday', startTime: '09:30 AM', endTime: '10:25 AM', subject: 'Biology', teacher: 'Dr. M. Finch', room: 'Lab 310', classGroup: 'Grade 10A' },
  { id: 'tt_20', day: 'Friday', startTime: '10:40 AM', endTime: '11:35 AM', subject: 'Student Assembly / Club Hour', teacher: 'All Staff', room: 'Auditorium', classGroup: 'Grade 10A' }
];

export const INITIAL_FEES: FeeInvoice[] = [
  {
    id: 'INV-2026-01',
    title: 'Term 1 Tuition & Academic Fees',
    amount: 2850,
    dueDate: '2025-09-15',
    status: 'paid',
    category: 'Tuition',
    paidDate: '2025-09-10',
    paymentMethod: 'Visa ending in 4482',
    receiptNumber: 'REC-884920'
  },
  {
    id: 'INV-2026-02',
    title: 'Annual Science Laboratory Equipment Fee',
    amount: 350,
    dueDate: '2025-10-01',
    status: 'paid',
    category: 'Library & Lab',
    paidDate: '2025-09-28',
    paymentMethod: 'Apple Pay',
    receiptNumber: 'REC-885104'
  },
  {
    id: 'INV-2026-03',
    title: 'Term 2 Tuition & Campus Infrastructure',
    amount: 2850,
    dueDate: '2026-03-25',
    status: 'pending',
    category: 'Tuition'
  },
  {
    id: 'INV-2026-04',
    title: 'Spring Varsity Bus Transport & Athletics Pass',
    amount: 420,
    dueDate: '2026-04-10',
    status: 'pending',
    category: 'Transport'
  }
];
