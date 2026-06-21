# Smart Campus Student Portal - Backend API

A complete, production-grade Node.js backend project built using Express.js and MySQL (raw SQL queries, no ORM) for the Smart Campus Student Portal. It features role-based access control, transaction-based multi-table entries, input validations, security headers, paginated listings, and dashboard analytics.

---

## 🛠️ Tech Stack & Features

- **Node.js & Express.js** - Robust application routing and structure.
- **MySQL via `mysql2`** - Raw, performance-optimized SQL statements using connection pools and transaction support.
- **Security** - `helmet` headers, `cors` handling, and secure password hashing using `bcrypt`.
- **Authentication** - JWT-based stateless authentication (`jsonwebtoken`) with route-level role-based authorization filters.
- **Input Validation** - High-integrity body validations using `express-validator`.
- **Logging** - Morgan-based request logging for easy debugging.

---

## 📂 Architecture Overview

The backend uses a layered architecture to keep code decoupled, readable, and highly maintainable:
```
Routes ──► Middleware (Auth, Roles, Validation) ──► Controller ──► Service ──► Repository ──► MySQL Database
```

- **Routes**: Defines endpoints and maps them to controllers, injecting validation rules and role restrictions.
- **Middleware**: Intercepts requests to check JWT tokens (`authMiddleware`), enforce role limits (`roleMiddleware`), process inputs (`validateMiddleware`), and catch errors (`errorMiddleware`).
- **Controllers**: Handles request extraction and returns unified responses (`success` or `error` using the `ApiResponse` class).
- **Services**: Houses core business rules, entity uniqueness checks, and validations (e.g., verifying student enrollment before marking attendance).
- **Repositories**: Runs pure SQL queries against the MySQL database. Operates database transactions during multi-table insertions (such as user account + student profile creations).

---

## 🚀 Setup & Execution

### Prerequisites

- **Node.js** (v16+) and **npm** installed.
- **MySQL Server** running locally on port `3306` with user `root` and password `root`.

### 1. Installation

Clone or locate the project and run the following command in the `student_portal_backend/` directory:
```bash
npm install
```

### 2. Environment Variables Configuration

Copy the template configuration to create your `.env` file:
```bash
cp .env.example .env
```
Confirm the settings in `.env`:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=root
DB_NAME=student_portal_db
JWT_SECRET=bf3e23bfa15c36399bd51aef6302517865c369fa7f7fa2032e55d6484643a6d9
JWT_EXPIRES_IN=7d
```

### 3. Database Initialization & Seeding

We have provided an automated Node.js database setup utility. This reads `sql/schema.sql` and `sql/seed.sql` and executes them using multi-statement queries:
```bash
node scripts/db_setup.js
```
This initializes the database (`student_portal_db`) and inserts:
- **1 Admin** (`admin@campus.com`)
- **3 Faculty** (CS, EE departments)
- **8 Students** (CS, EE departments)
- **4 Courses** (DBMS, Web Tech, DSA, Network Theory)
- Enrolled records, attendance records, mid/assignment marks, and role-filtered notices.
- *Default Password for all seeded users:* `Password123!`

### 4. Running the Server

Start the development server with hot-reloading via nodemon:
```bash
npm run dev
```
The server starts listening on `http://localhost:5000`.

---

## 🔐 Roles and Permissions Matrix

| Entity/Endpoint | Admin | Faculty | Student |
| :--- | :--- | :--- | :--- |
| **Users / Auth** | Full CRUD | Self Only | Self Only |
| **Students List** | Read/Write (CRUD) | None | None |
| **Faculty List** | Read/Write (CRUD) | None | None |
| **Courses List** | Read/Write (CRUD) | Read-Only | Read-Only |
| **Enroll / Drop** | Read/Write | None | None |
| **Attendance** | Read Report | Mark (Assigned Courses) | Read Self Stats |
| **Marks / Grades** | Read Report | Enter (Assigned Courses) | Read Self Marks |
| **Notices** | Create Notice | View Filtered | View Filtered |
| **Dashboard** | Admin Overview | Faculty Overview | Student Overview |

---

## 📖 API Endpoints Reference

### Base Path: `/api/v1`

### 1. Auth Module (`/auth`)

#### • Login User
* **URL:** `POST /auth/login`
* **Body:**
```json
{
  "email": "turing@campus.com",
  "password": "Password123!"
}
```
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOi...",
    "user": {
      "id": 2,
      "full_name": "Dr. Alan Turing",
      "email": "turing@campus.com",
      "role": "FACULTY"
    }
  }
}
```

#### • Get Logged-In User details (Me)
* **URL:** `GET /auth/me`
* **Headers:** `Authorization: Bearer <token>`
* **Success Response (200 OK) [For Faculty]:**
```json
{
  "success": true,
  "message": "User profile fetched successfully",
  "data": {
    "id": 2,
    "full_name": "Dr. Alan Turing",
    "email": "turing@campus.com",
    "role": "FACULTY",
    "is_active": 1,
    "facultyId": 1,
    "facultyDetails": {
      "id": 1,
      "department": "Computer Science"
    }
  }
}
```

---

### 2. Students Module (`/students`)

#### • List Students (Admin Only)
* **URL:** `GET /students?department=Computer Science&page=1&limit=2`
* **Headers:** `Authorization: Bearer <admin_token>`
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Students fetched successfully",
  "data": {
    "items": [
      {
        "id": 8,
        "user_id": 12,
        "student_code": "STU008",
        "phone": "8234567890",
        "gender": "MALE",
        "date_of_birth": "2000-10-10",
        "department": "Computer Science",
        "year_of_study": 4,
        "semester": 8,
        "section": "A",
        "status": "ACTIVE",
        "full_name": "Henry Cavill",
        "email": "henry@campus.com"
      }
    ],
    "pagination": {
      "totalItems": 7,
      "totalPages": 4,
      "currentPage": 1,
      "limit": 2
    }
  }
}
```

#### • Create Student Profile (Admin Only)
* **URL:** `POST /students`
* **Body:**
```json
{
  "email": "newstudent@campus.com",
  "password": "Password123!",
  "full_name": "Peter Parker",
  "student_code": "STU009",
  "phone": "9998887770",
  "gender": "MALE",
  "date_of_birth": "2003-08-10",
  "department": "Computer Science",
  "year_of_study": 1,
  "semester": 1,
  "section": "A",
  "address": "Queens, New York",
  "guardian_name": "May Parker",
  "guardian_phone": "9998887771",
  "admission_date": "2024-08-01"
}
```
* **Success Response (201 Created):**
```json
{
  "success": true,
  "message": "Student created successfully",
  "data": {
    "id": 9,
    "user_id": 13,
    "student_code": "STU009",
    "phone": "9998887770",
    "gender": "MALE",
    "date_of_birth": "2003-08-10",
    "department": "Computer Science",
    "year_of_study": 1,
    "semester": 1,
    "section": "A",
    "full_name": "Peter Parker",
    "email": "newstudent@campus.com"
  }
}
```

---

### 3. Faculty Module (`/faculty`)

#### • Assign Course Faculty (Admin Only)
* **URL:** `POST /courses/assign-faculty`
* **Body:**
```json
{
  "course_id": 3,
  "faculty_id": 2
}
```
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Faculty assigned to course successfully",
  "data": {
    "courseId": 3,
    "facultyId": 2,
    "facultyName": "Prof. Ada Lovelace"
  }
}
```

---

### 4. Attendance Module (`/attendance`)

#### • Mark Attendance (Faculty Only, Assigned Courses Only)
* **URL:** `POST /attendance`
* **Body:**
```json
{
  "student_id": 1,
  "course_id": 1,
  "attendance_date": "2026-06-21",
  "status": "PRESENT"
}
```
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Attendance marked successfully",
  "data": {
    "student_id": 1,
    "course_id": 1,
    "attendance_date": "2026-06-21",
    "status": "PRESENT"
  }
}
```

---

### 5. Marks Module (`/marks`)

#### • Enter Marks (Faculty Only, Assigned Courses Only)
* **URL:** `POST /marks`
* **Body:**
```json
{
  "student_id": 1,
  "course_id": 1,
  "exam_type": "ASSIGNMENT",
  "max_marks": 50,
  "obtained_marks": 45.5,
  "remarks": "Great work on database modeling!"
}
```
* **Success Response (201 Created):**
```json
{
  "success": true,
  "message": "Marks entered successfully",
  "data": {
    "id": 9,
    "student_id": 1,
    "course_id": 1,
    "exam_type": "ASSIGNMENT",
    "max_marks": 50,
    "obtained_marks": 45.5,
    "remarks": "Great work on database modeling!"
  }
}
```

---

### 6. Notice Board Module (`/notices`)

#### • Get Notice Board (Role-Filtered Audience)
* **URL:** `GET /notices`
* **Success Response (200 OK) [When logged in as a Student]:**
```json
{
  "success": true,
  "message": "Notices retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "Final Examinations Schedule",
      "content": "The end semester examination will commence from July 10, 2026...",
      "audience": "ALL",
      "created_by": 1,
      "created_at": "2026-06-21 11:30:00",
      "author_name": "Admin General"
    },
    {
      "id": 3,
      "title": "Hostel Clearance Notice",
      "content": "All student residents must submit hostel clearance forms...",
      "audience": "STUDENTS",
      "created_by": 1,
      "created_at": "2026-06-21 11:32:00",
      "author_name": "Admin General"
    }
  ]
}
```

---

### 7. Dashboards (`/dashboard`)

#### • GET `/dashboard/student` (Student Logged In)
* **URL:** `GET /dashboard/student`
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Student dashboard stats fetched successfully",
  "data": {
    "overview": {
      "total_enrolled_courses": 2,
      "overall_attendance_percentage": 66.67,
      "total_sessions": 3,
      "total_attended": 2
    },
    "recent_marks": [
      {
        "id": 2,
        "student_id": 1,
        "course_id": 1,
        "exam_type": "ASSIGNMENT",
        "max_marks": "20.00",
        "obtained_marks": "18.00",
        "remarks": "Good documentation",
        "entered_by": 1,
        "course_code": "CS301",
        "course_name": "Database Management Systems",
        "entered_by_name": "Dr. Alan Turing"
      }
    ],
    "recent_notices": [
      {
        "id": 1,
        "title": "Final Examinations Schedule",
        "content": "...",
        "audience": "ALL",
        "created_by": 1,
        "created_at": "2026-06-21 11:30:00",
        "author_name": "Admin General"
      }
    ]
  }
}
```
