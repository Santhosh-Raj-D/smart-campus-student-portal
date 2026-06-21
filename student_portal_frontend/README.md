# Smart Campus Student Portal - Frontend Web Client

A client-side web application built using **vanilla HTML5, CSS3, and JavaScript (ES6)**. It connects to the Smart Campus REST API to offer dashboard panels and administrative workflows tailored to specific user roles (ADMIN, FACULTY, STUDENT).

---

## 🎨 Visual Design Aesthetics

The client features a **dark, cinematic, editorial-style layout**:
- **Backgrounds**: Deep, rich charcoal (#0a0a0a) to prioritize focus.
- **Typography**: Editorial serif headings (Playfair Display) paired with a clean, modern sans-serif typeface (Inter) for readability.
- **Accents**: Muted amber actions (#d97706) used sparingly for buttons and indicators.
- **Layout**: Fixed sidebar navigation, high-contrast tables, card stat widgets, and minimal modals.

---

## 🔐 Credentials for Seeded Testing Accounts

Use these pre-seeded user accounts from the database to log in:

| Role | Username / Email | Password |
| :--- | :--- | :--- |
| **ADMIN** | `admin@campus.com` | `Password123!` |
| **FACULTY** | `turing@campus.com` | `Password123!` |
| **STUDENT** | `alice@campus.com` | `Password123!` |

---

## 📂 Directories & File Structure

```
student_portal_frontend/
  css/
    style.css               (Centralized styling: colors, variables, tables, cards, forms)
  js/
    config.js               (Stores global API base URL CONFIG.API_BASE_URL)
    api.js                  (Fetch wrapper: prepends URL, injects JWT headers, catches 401/403 re-routes)
    auth.js                 (Authentication storage, session getters, and role page-guards)
  index.html                (Login card entry point)
  admin/
    dashboard.html/.js      (Count widgets, notice archive list, student department counts)
    students.html/.js       (Students CRUD: filtering, pagination, modal form edit/add)
    faculty.html/.js        (Faculty CRUD)
    courses.html/.js        (Courses CRUD, and course-faculty assignment modals)
    enrollments.html/.js    (Registers students to courses and drop enrollment links)
    attendance-report.html  (Admin read-only attendance metrics breakdown)
    marks-report.html       (Admin read-only grade summaries)
    notices.html/.js        (Creates notices)
  faculty/
    dashboard.html/.js      (Assigned class lists, class averages, and notice listings)
    my-courses.html/.js     (Details of courses assigned to teach)
    attendance.html/.js     (Marking students PRESENT/ABSENT/LATE by date)
    marks.html/.js          (Grading sheet entries: ASSIGNMENT, MID, LAB, INTERNAL, FINAL)
  student/
    dashboard.html/.js      (Grade averages, notice archives, and recent mark updates)
    my-courses.html/.js     (Assigned subjects and details)
    attendance.html/.js     (Attended statistics and detailed log entries)
    marks.html/.js          (Aggregated grade reports)
    notices.html/.js        (Muted view notices list)
```

---

## 🚀 Execution Steps

### 1. Run the Backend API
Make sure the Smart Campus Node.js API backend is configured and running on:
`http://localhost:5000`

### 2. Start the Frontend Client
Open a terminal in the `student_portal_frontend` directory and start the static file server:
```bash
npm start
```
*Note: This script launches `serve` to serve the static folder on port `5500`.*

### 3. Access in Browser
Navigate to **[http://localhost:5500](http://localhost:5500)** in your browser and sign in using the test credentials above.
