# 🏫 BOSEI School Management Ecosystem — Backend

Complete REST API + Real-Time Socket.IO backend built with **Node.js**, **Express**, **MySQL**, and **Socket.IO**.

---

## 📁 Project Structure

```
server/
├── .env                  # Environment variables (copy from .env.example)
├── .env.example          # Template for environment variables
├── index.js              # Main server entry point
├── db.js                 # MySQL connection pool + auto schema creation + seeding
├── schema.sql            # Full SQL schema with seed data
├── socket.js             # Socket.IO real-time handlers
├── middleware/
│   └── auth.js           # JWT authentication & role-based authorization
└── routes/
    ├── auth.js           # POST /login, GET /profile
    ├── students.js       # GET /students, GET /:id
    ├── attendance.js     # GET/POST /attendance (teacher/admin)
    ├── assignments.js    # GET/POST /assignments, PUT /:id/submit, PUT /:id/grade
    ├── exams.js          # GET/POST /exams (teacher/admin)
    ├── messages.js       # GET/POST /messages/threads, /threads/:id/send
    ├── users.js          # CRUD teachers/parents (admin)
    ├── announcements.js  # GET/POST /announcements (admin)
    └── admin.js          # Classes, matches, timetable, notifications
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ installed
- **MySQL** v8+ installed and running
- **npm** or **yarn**

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment
```bash
cp server/.env.example server/.env
```
Edit `server/.env` and set your MySQL credentials:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=bosei_school_db
JWT_SECRET=change_this_to_a_random_secret
```

### Step 3: Start the Backend Server
```bash
npm run server
```

The server will:
- ✅ Auto-create the `bosei_school_db` database
- ✅ Auto-create all tables (no manual SQL import needed)
- ✅ Seed default users, students, exams, assignments
- ✅ Start Socket.IO real-time server
- ✅ Serve the frontend SPA on the same port

### Step 4: Access the Application
- **Frontend**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

---

## 🔑 Default Login Credentials

| Role      | Email                          | Password    |
|-----------|--------------------------------|-------------|
| Admin     | `e.rostova@boseischools.edu`   | `admin123`  |
| Teacher   | `d.miller@boseischools.edu`    | `teacher123`|
| Parent    | `sarah.chen@innovate.net`      | `parent123` |
| Student   | `leo.chen@student.boseischools.edu` | `student123` |

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint           | Access     | Description                     |
|--------|--------------------|------------|---------------------------------|
| POST   | `/api/auth/login`  | Public     | Login with email + password     |
| GET    | `/api/auth/profile`| Authenticated | Get current user profile   |

### Students
| Method | Endpoint           | Access     | Description                     |
|--------|--------------------|------------|---------------------------------|
| GET    | `/api/students`    | Authenticated | List all students           |
| GET    | `/api/students/:id`| Authenticated | Get student by ID          |

### Attendance (Teacher/Admin only)
| Method | Endpoint           | Access       | Description                     |
|--------|--------------------|--------------|---------------------------------|
| GET    | `/api/attendance`  | Authenticated | View attendance records       |
| POST   | `/api/attendance`  | Teacher/Admin | Record attendance + auto-notify parents |

### Assignments
| Method | Endpoint                      | Access       | Description                     |
|--------|-------------------------------|--------------|---------------------------------|
| GET    | `/api/assignments`            | Authenticated | List all assignments           |
| POST   | `/api/assignments`            | Teacher/Admin | Create/publish assignment      |
| PUT    | `/api/assignments/:id/submit` | Student      | Submit assignment              |
| PUT    | `/api/assignments/:id/grade`  | Teacher/Admin | Grade submission               |

### Exams / Grades (Teacher/Admin only)
| Method | Endpoint        | Access       | Description                     |
|--------|-----------------|--------------|---------------------------------|
| GET    | `/api/exams`    | Authenticated | View exam results              |
| POST   | `/api/exams`    | Teacher/Admin | Post exam score + notify parent |

### Messages / Chat
| Method | Endpoint                                 | Access      | Description                     |
|--------|------------------------------------------|-------------|---------------------------------|
| GET    | `/api/messages/threads`                  | Authenticated | List chat threads            |
| GET    | `/api/messages/threads/:threadId`        | Authenticated | Get messages in a thread     |
| POST   | `/api/messages/threads/:threadId/send`   | Authenticated | Send message (real-time)     |
| POST   | `/api/messages/threads`                  | Authenticated | Create new chat thread       |

### Users (Admin only)
| Method | Endpoint                         | Access | Description                     |
|--------|----------------------------------|--------|---------------------------------|
| GET    | `/api/users`                     | Admin  | List all teachers & parents     |
| GET    | `/api/users/teachers`            | Authenticated | List teachers            |
| GET    | `/api/users/parents`             | Authenticated | List parents             |
| POST   | `/api/users`                     | Admin  | Add new teacher or parent       |
| DELETE | `/api/users/:id`                 | Admin  | Remove user                     |
| PUT    | `/api/users/:id/reset-password`  | Admin  | Reset user password to default  |

### Admin Operations
| Method | Endpoint                       | Access | Description                     |
|--------|--------------------------------|--------|---------------------------------|
| GET    | `/api/admin/classes`           | Admin  | List school classes             |
| POST   | `/api/admin/classes`           | Admin  | Create class                    |
| DELETE | `/api/admin/classes/:id`       | Admin  | Delete class                    |
| GET    | `/api/admin/matches`           | Admin  | Parent-Teacher matches          |
| POST   | `/api/admin/matches`           | Admin  | Create match                    |
| GET    | `/api/admin/timetable`         | Authenticated | View timetable             |
| GET    | `/api/admin/notifications`     | Authenticated | View notifications         |
| PUT    | `/api/admin/notifications/:id/read` | Authenticated | Mark notification read  |
| PUT    | `/api/admin/notifications/read-all` | Authenticated | Mark all read        |

### Announcements
| Method | Endpoint                  | Access | Description                     |
|--------|---------------------------|--------|---------------------------------|
| GET    | `/api/announcements`      | Authenticated | View announcements        |
| POST   | `/api/announcements`      | Admin  | Broadcast announcement         |

---

## 📡 Socket.IO Events

### Client → Server
| Event            | Data                    | Description                          |
|------------------|-------------------------|--------------------------------------|
| `authenticate`   | `{ token: string }`     | Authenticate socket with JWT token   |
| `send_message`   | `{ thread_id, content }`| Send real-time chat message          |
| `join_thread`    | `thread_id`             | Join a chat thread room              |

### Server → Client
| Event            | Data                    | Description                          |
|------------------|-------------------------|--------------------------------------|
| `new_message`    | `{ id, content, ... }`  | New message in a chat thread         |
| `notification`   | `{ title, message, ... }` | Push notification (attendance, grade, message) |
| `new_assignment` | `{ title, subject, ... }` | New assignment published            |
| `new_announcement` | `{ title, content, ... }` | New announcement broadcast          |

---

## 🗄️ Database Schema

The server auto-creates these tables:
- `users` — All registered users (parent, teacher, admin)
- `students` — Student records with GPA, attendance, parent info
- `school_classes` — Class definitions (Grade 10A, 10B, etc.)
- `parent_teacher_matches` — Parent ↔ Teacher relationships
- `attendance` — Daily attendance records with parent alert tracking
- `exams` — Exam results with scores, grades, teacher feedback
- `assignments` — Homework tasks with submission/grading workflow
- `chat_threads` — Conversation threads between users
- `messages` — Individual chat messages
- `announcements` — School-wide announcements and alerts
- `notifications` — Real-time push notification log
- `timetable_slots` — Weekly class schedule

---

## 🔒 Security

- **JWT tokens** expire after 7 days
- **Passwords** are hashed with bcrypt (10 rounds)
- **Role-based access control** enforced on every protected route
- **CORS** enabled for frontend origin
- **Input validation** on all POST/PUT endpoints

---

## 🛠️ Development

```bash
# Start backend server (auto-creates DB, tables, seeds data)
npm run server

# Start frontend dev server separately
npm run dev

# Build frontend for production
npm run build
```

---

## 📝 Notes

- MySQL must be running before starting the server
- The server auto-creates all tables — no manual SQL import needed
- Default users are seeded on every first startup
- For production: use environment variables, HTTPS, and a process manager (PM2)
- To change the default password after signup, use the admin `/api/users/:id/reset-password` endpoint
