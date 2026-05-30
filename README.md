# 🏫 Bosei – Integrated School Management Ecosystem

A full-stack real-time school management platform connecting students, parents, teachers, and administrators in a single centralized environment.

---

## 🔐 Demo Login Credentials

| Role | Email | Password | Description |
|:---|:---|:---|:---|
| **👨‍ Admin** | `e.rostova@boseischools.edu` | `admin123` | Full system control – manage users, classes, announcements |
| **👨‍🏫 Teacher** | `d.miller@boseischools.edu` | `teacher123` | Physics & Math Lead – record attendance, post grades, chat with parents |
| **👪 Parent** | `sarah.chen@innovate.net` | `parent123` | Parent of Leo Chen (Grade 10A) – monitor progress, receive alerts |
| **🎓 Student** | `leo.chen@student.boseischools.edu` | `student123` | Grade 10A student – submit assignments, view timetable |

> ⚠️ **These are demonstration accounts only.** Change passwords and create real users in production via the Admin panel.

---

## ✨ Core Features

### 📡 Real-Time Capabilities
- **Live Attendance Alerts** – Parents receive instant push notifications when their child is marked absent or late
- **Instant Parent–Teacher Chat** – WebSocket-powered messaging with real-time delivery and read receipts
- **Grade Post Notifications** – Teachers posting a score instantly triggers a notification to the connected parent
- **Announcement Broadcasts** – Admin emergency alerts reach all users in real time

### 👨‍ Teacher Features
- Daily attendance register with one-click present/absent/late marking
- Create and publish assignments with due dates and point values
- Post exam scores with teacher feedback comments
- Grade student submissions with score and constructive feedback
- Chat directly with parents about student progress

### 👪 Parent Features
- View child's continuous assessment scores and class average benchmarks
- Download official PDF report cards with all grades and teacher feedback
- Monitor attendance history with parent alert confirmation status
- Real-time chat with assigned teachers
- View school announcements, circulars, and emergency notices

### 🎓 Student Features
- View weekly class timetable with room numbers and teacher names
- Submit homework assignments digitally
- Track personal academic performance across subjects
- View assigned tasks and completion status

### 🛡️ Admin Features
- Add/remove teachers and parents with auto-generated login credentials
- Reset any user's password to default
- Create and delete school classes (Grade 10A, 10B, etc.)
- Match parents to teachers with student context linking
- View all students with GPA, attendance rate, and parent contact information
- View all teachers with assigned classrooms
- View all parents with their child and matched teacher
- Broadcast announcements with priority levels (low, medium, high, emergency)
- Full notification management system

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **React 19** | Component-based UI framework |
| **TypeScript** | Type-safe development |
| **Vite** | Fast build tool and dev server |
| **Tailwind CSS 4** | Utility-first styling |
| **Lucide React** | Icon library |
| **jsPDF + AutoTable** | Client-side PDF report generation |
| **Socket.IO Client** | Real-time WebSocket communication |

### Backend
| Technology | Purpose |
|---|---|
| **Node.js** | JavaScript runtime environment |
| **Express** | RESTful API framework |
| **MySQL** | Relational database |
| **Socket.IO** | Real-time bidirectional communication |
| **jsonwebtoken** | JWT-based authentication |
| **bcryptjs** | Secure password hashing |
| **mysql2/promise** | MySQL client with async/await support |
| **dotenv** | Environment variable management |
| **CORS** | Cross-origin resource sharing |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v20+ installed
- **MySQL** v8+ running locally or on a remote server
- **npm** or **yarn** package manager

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp server/.env.example server/.env
```

Edit `server/.env` with your MySQL credentials:
```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=bosei_school_db
DB_PORT=3306

JWT_SECRET=your_random_secret_key_change_in_production
FRONTEND_URL=http://localhost:3000
```

### 3. Build Frontend
```bash
npm run build
```
This compiles the React app into `dist/` which the Express server will serve statically.

### 4. Start the Server
```bash
npm run server
```

On first run, the server will:
1. ✅ Create the `bosei_school_db` database automatically
2. ✅ Create all 12 tables with proper indexes and relationships
3. ✅ Seed default user accounts (admin, teacher, parent, student)
4. ✅ Seed sample students, exam results, assignments, and announcements
5. ✅ Start the Express API + Socket.IO real-time server
6. ✅ Serve the frontend SPA at `http://localhost:5000`

### 5. Access the Application
Open your browser to **`http://localhost:5000`**

You should see the login page with a green **🟢 Backend Online** badge.

---

## 📖 API Reference

### Authentication

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/auth/login` | Public | Login with email, password, role → returns JWT token + user profile |
| `GET` | `/api/auth/profile` | Authenticated | Get current authenticated user's profile |
| `GET` | `/api/health` | Public | Server health check (confirms backend is online) |

### Students

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/students` | Authenticated | List all registered students |
| `GET` | `/api/students/:id` | Authenticated | Get a specific student by ID |

### Attendance

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/attendance` | Authenticated | View attendance records (optional `?student_id=` filter) |
| `POST` | `/api/attendance` | Teacher/Admin | Record attendance – auto-notifies parent if absent or late via Socket.IO |

### Assignments

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/assignments` | Authenticated | List all assignments |
| `POST` | `/api/assignments` | Teacher/Admin | Create and publish a new assignment (broadcasts to students) |
| `PUT` | `/api/assignments/:id/submit` | Student | Submit homework file/assignment |
| `PUT` | `/api/assignments/:id/grade` | Teacher/Admin | Grade a submitted assignment with score and feedback |

### Exams / Grades

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/exams` | Authenticated | View exam results (optional `?student_id=` filter) |
| `POST` | `/api/exams` | Teacher/Admin | Post exam score – real-time notification pushed to parent |

### Messages / Chat

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/messages/threads` | Authenticated | List all chat threads for the current user |
| `GET` | `/api/messages/threads/:id` | Authenticated | Get all messages within a specific thread |
| `POST` | `/api/messages/threads/:id/send` | Authenticated | Send a message (real-time delivery via Socket.IO) |
| `POST` | `/api/messages/threads` | Authenticated | Create a new chat thread between two users |

### Users (Admin Management)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/users` | Admin | List all teachers and parents with full details |
| `GET` | `/api/users/teachers` | Authenticated | List all registered teachers |
| `GET` | `/api/users/parents` | Authenticated | List all registered parents |
| `POST` | `/api/users` | Admin | Add a new teacher or parent (auto-generates password `demo123`) |
| `DELETE` | `/api/users/:id` | Admin | Permanently remove a user |
| `PUT` | `/api/users/:id/reset-password` | Admin | Reset user password to default `demo123` |

### Admin Operations

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/admin/classes` | Admin | List all school classes |
| `POST` | `/api/admin/classes` | Admin | Create a new class |
| `DELETE` | `/api/admin/classes/:id` | Admin | Delete a class |
| `GET` | `/api/admin/matches` | Admin | View all parent-teacher-student matches |
| `POST` | `/api/admin/matches` | Admin | Create a new parent-teacher-student match |
| `GET` | `/api/admin/timetable` | Authenticated | View weekly class schedule (optional `?day=` filter) |
| `GET` | `/api/admin/notifications` | Authenticated | View all notifications for current user |
| `PUT` | `/api/admin/notifications/:id/read` | Authenticated | Mark a single notification as read |
| `PUT` | `/api/admin/notifications/read-all` | Authenticated | Mark all notifications as read |

### Announcements

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/announcements` | Authenticated | View all school announcements and circulars |
| `POST` | `/api/announcements` | Admin | Broadcast a new announcement (real-time push to all users) |

---

## 📡 Real-Time Socket.IO Events

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `authenticate` | `{ token: string }` | Authenticate socket connection with JWT token |
| `send_message` | `{ thread_id, content }` | Send a real-time chat message |
| `join_thread` | `thread_id (string)` | Join a specific chat thread room |

### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `new_message` | `{ id, thread_id, sender_name, sender_role, content, timestamp }` | New message broadcast to all thread participants |
| `notification` | `{ title, message, type, read }` | Push notification (attendance alert, grade posted, new message) |
| `new_assignment` | `{ title, subject, due_date, total_points }` | New assignment broadcast to students |
| `new_announcement` | `{ title, content, category, priority }` | School-wide announcement broadcast |

### Real-Time Flow Example: Attendance Alert
1. Teacher marks student "absent" → `POST /api/attendance`
2. Server saves record to MySQL
3. Server queries MySQL for the student's parent
4. Server emits `notification` event via Socket.IO to the parent's room
5. Parent's frontend receives the notification and displays a toast alert

---

## 🗄️ Database Schema

### Tables Overview (12 Tables)

| Table | Description | Key Columns |
|-------|-------------|-------------|
| `users` | All school users (parent, teacher, admin, student) | `id`, `name`, `email`, `password`, `role`, `avatar`, `associated_student_id` |
| `students` | Student academic records | `id`, `name`, `grade`, `roll_number`, `attendance_rate`, `gpa`, `parent_email` |
| `school_classes` | Class definitions | `id`, `name`, `grade`, `teacher_id`, `student_count` |
| `parent_teacher_matches` | Parent ↔ Teacher ↔ Student relationships | `parent_id`, `teacher_id`, `student_id`, `relationship` |
| `attendance` | Daily attendance records | `id`, `student_id`, `date`, `status`, `notified_parent`, `created_by` |
| `exams` | Exam results and scores | `id`, `student_id`, `subject`, `exam_name`, `score`, `max_score`, `grade`, `feedback` |
| `assignments` | Homework tasks with submission workflow | `id`, `title`, `subject`, `status`, `due_date`, `total_points`, `created_by` |
| `chat_threads` | Conversation threads between users | `id`, `participant_1_id`, `participant_2_id`, `subject`, `unread_count` |
| `messages` | Individual chat messages | `id`, `thread_id`, `sender_id`, `receiver_id`, `content`, `is_read` |
| `announcements` | School-wide circulars and alerts | `id`, `title`, `content`, `author`, `category`, `priority`, `target_audience` |
| `notifications` | Real-time push notification log | `id`, `target_user_id`, `target_role`, `title`, `message`, `type`, `is_read` |
| `timetable_slots` | Weekly class scheduling | `id`, `day_of_week`, `start_time`, `end_time`, `subject`, `teacher`, `room` |

### Key Relationships
- **students** → **attendance** (one-to-many) – Each student has many attendance records
- **students** → **exams** (one-to-many) – Each student has many exam results
- **users (teachers)** → **assignments** (one-to-many) – Teachers create many assignments
- **users (teachers/parents)** → **chat_threads** (many-to-many) – Connected via thread table
- **parent_teacher_matches** links parents ↔ teachers ↔ students in a three-way relationship

---

## 📁 Project Structure

```
bosei-school-management-system/
├── dist/                           # Built frontend (served by Express)
├── node_modules/
├── server/                         # ── Backend Application ──
│   ├── index.js                    # Main entry: Express + Socket.IO + static file serving
│   ├── db.js                       # MySQL pool + auto schema creation + seed data
│   ├── socket.js                   # Socket.IO real-time event handlers
│   ├── .env                        # Environment variables (DB credentials, JWT secret)
│   ├── .env.example                # Environment template for new installations
│   ├── middleware/
│   │   └── auth.js                 # JWT verification + role-based authorization
│   └── routes/
│       ├── auth.js                 # Login, profile endpoints
│       ├── students.js             # Student listing endpoints
│       ├── attendance.js           # Attendance record + auto parent notification
│       ├── assignments.js          # Assignment CRUD + submit/grade
│       ├── exams.js                # Exam score posting + parent notification
│       ├── messages.js             # Chat threads + real-time messaging
│       ├── users.js                # Admin: manage teachers/parents
│       ├── announcements.js        # School circular broadcasting
│       └── admin.js                # Classes, matches, timetable, notifications
├── src/                            # ── Frontend React Application ──
│   ├── api/
│   │   ├── client.ts               # HTTP API client with JWT auth headers
│   │   └── socket.ts               # Socket.IO client wrapper with event handlers
│   ├── components/
│   │   ├── Navbar.tsx              # Top navigation bar with notifications dropdown
│   │   ├── Sidebar.tsx             # Collapsible side navigation menu
│   │   ├── RoleQuickSwitch.tsx     # Persona switcher for demo purposes
│   │   └── Toast.tsx               # Real-time notification toast popups
│   ├── context/
│   │   └── AppContext.tsx          # Global state management + API integration layer
│   ├── data/
│   │   └── mockData.ts             # Initial seed data (used as fallback)
│   ├── types.ts                    # TypeScript type definitions for all entities
│   ├── views/
│   │   ├── LoginPage.tsx           # Role selection + login with server status check
│   │   ├── DashboardView.tsx       # Main dashboard with scenario simulation
│   │   ├── MessagesView.tsx        # Parent-teacher real-time chat interface
│   │   ├── PerformanceView.tsx     # Grades analytics + PDF report card download
│   │   ├── AssignmentsView.tsx     # Homework creation, submission, and grading
│   │   ├── AttendanceView.tsx      # Daily attendance register with alert tracking
│   │   ├── TimetableView.tsx       # Weekly class schedule viewer
│   │   ├── AnnouncementsView.tsx   # School notices and emergency alerts
│   │   ├── FeesView.tsx            # Fee management and payment tracking
│   │   └── AdminView.tsx           # Full admin panel (users, classes, matching)
│   ├── App.tsx                     # Main app component with authentication routing
│   ├── main.tsx                    # React application entry point
│   ├── index.css                   # Tailwind CSS imports
│   └── vite-env.d.ts               # Vite environment type declarations
├── package.json                    # Project dependencies and scripts
├── vite.config.ts                  # Vite build configuration
├── tsconfig.json                   # TypeScript compiler configuration
├── index.html                      # HTML entry point
└── README.md                       # This documentation file
```

---

## 🔧 Troubleshooting

### "Backend Offline" shown on login page
The Node.js backend server is not running. Start it with:
```bash
npm run server
```
Ensure MySQL is running and `server/.env` has the correct database credentials.

### "Failed to fetch" errors in the browser
Same as above – the backend server must be running for any API calls to work. The login page checks `http://localhost:5000/api/health` every 10 seconds and updates the status badge accordingly.

### MySQL connection refused
1. Verify MySQL is running: `mysql --version`
2. Check `server/.env` has correct `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_PORT`
3. Verify MySQL is listening on the correct port: `netstat -an | grep 3306`
4. If MySQL requires a socket connection, set `DB_HOST` to the socket path

### Port 5000 already in use
Change the `PORT` value in `server/.env` to another available port (e.g., `5001`) and restart the server.

### Socket.IO not connecting
1. Ensure the backend is running on the same host and port
2. Check the browser console for WebSocket connection errors
3. Verify no corporate firewall or browser extension is blocking WebSocket connections
4. Confirm the JWT token is valid (check `localStorage` for `bosei_token`)

### "Module not found" errors
All backend files now use ES Module syntax (`import`/`export`). Ensure no files were accidentally renamed to `.cjs`. The project's `package.json` has `"type": "module"` which requires ES Module syntax throughout.

---

## 📄 License

This project is a demonstration of a school management ecosystem. Modify and extend as needed for your institutional requirements. All code is provided as-is for educational and demonstration purposes.

---

**Built with:** React 19 · TypeScript · Tailwind CSS 4 · Node.js · Express · MySQL 8 · Socket.IO · jsPDF
