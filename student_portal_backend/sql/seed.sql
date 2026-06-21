USE `student_portal_db`;

-- Clear existing data (in case seed is run multiple times)
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE `notices`;
TRUNCATE TABLE `marks`;
TRUNCATE TABLE `attendance`;
TRUNCATE TABLE `enrollments`;
TRUNCATE TABLE `course_faculty`;
TRUNCATE TABLE `courses`;
TRUNCATE TABLE `faculty`;
TRUNCATE TABLE `students`;
TRUNCATE TABLE `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Insert Users (Admin, 3 Faculty, 8 Students)
-- All users share the password 'Password123!' (bcrypt hash: $2b$10$1ThmpkErsmjHB5q0irGrG.FBmkPxXew9aepE4Q0EeOf6ZpRWo2W/a)
INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `role`, `is_active`) VALUES
(1, 'Admin General', 'admin@campus.com', '$2b$10$1ThmpkErsmjHB5q0irGrG.FBmkPxXew9aepE4Q0EeOf6ZpRWo2W/a', 'ADMIN', 1),
(2, 'Dr. Alan Turing', 'turing@campus.com', '$2b$10$1ThmpkErsmjHB5q0irGrG.FBmkPxXew9aepE4Q0EeOf6ZpRWo2W/a', 'FACULTY', 1),
(3, 'Prof. Ada Lovelace', 'lovelace@campus.com', '$2b$10$1ThmpkErsmjHB5q0irGrG.FBmkPxXew9aepE4Q0EeOf6ZpRWo2W/a', 'FACULTY', 1),
(4, 'Dr. Grace Hopper', 'hopper@campus.com', '$2b$10$1ThmpkErsmjHB5q0irGrG.FBmkPxXew9aepE4Q0EeOf6ZpRWo2W/a', 'FACULTY', 1),
(5, 'Alice Smith', 'alice@campus.com', '$2b$10$1ThmpkErsmjHB5q0irGrG.FBmkPxXew9aepE4Q0EeOf6ZpRWo2W/a', 'STUDENT', 1),
(6, 'Bob Jones', 'bob@campus.com', '$2b$10$1ThmpkErsmjHB5q0irGrG.FBmkPxXew9aepE4Q0EeOf6ZpRWo2W/a', 'STUDENT', 1),
(7, 'Charlie Brown', 'charlie@campus.com', '$2b$10$1ThmpkErsmjHB5q0irGrG.FBmkPxXew9aepE4Q0EeOf6ZpRWo2W/a', 'STUDENT', 1),
(8, 'David Miller', 'david@campus.com', '$2b$10$1ThmpkErsmjHB5q0irGrG.FBmkPxXew9aepE4Q0EeOf6ZpRWo2W/a', 'STUDENT', 1),
(9, 'Eva Green', 'eva@campus.com', '$2b$10$1ThmpkErsmjHB5q0irGrG.FBmkPxXew9aepE4Q0EeOf6ZpRWo2W/a', 'STUDENT', 1),
(10, 'Frank Castle', 'frank@campus.com', '$2b$10$1ThmpkErsmjHB5q0irGrG.FBmkPxXew9aepE4Q0EeOf6ZpRWo2W/a', 'STUDENT', 1),
(11, 'Grace Kelly', 'grace@campus.com', '$2b$10$1ThmpkErsmjHB5q0irGrG.FBmkPxXew9aepE4Q0EeOf6ZpRWo2W/a', 'STUDENT', 1),
(12, 'Henry Cavill', 'henry@campus.com', '$2b$10$1ThmpkErsmjHB5q0irGrG.FBmkPxXew9aepE4Q0EeOf6ZpRWo2W/a', 'STUDENT', 1);

-- 2. Insert Faculty Records
INSERT INTO `faculty` (`id`, `user_id`, `faculty_code`, `phone`, `department`, `designation`, `qualification`, `experience_years`, `joining_date`, `status`) VALUES
(1, 2, 'FAC001', '9876543210', 'Computer Science', 'Associate Professor', 'Ph.D. in Computer Science', 10, '2018-08-15', 'ACTIVE'),
(2, 3, 'FAC002', '9876543211', 'Computer Science', 'Professor', 'Ph.D. in Information Technology', 15, '2015-01-10', 'ACTIVE'),
(3, 4, 'FAC003', '9876543212', 'Electrical Engineering', 'Assistant Professor', 'Ph.D. in VLSI', 5, '2021-07-20', 'ACTIVE');

-- 3. Insert Student Records
INSERT INTO `students` (`id`, `user_id`, `student_code`, `phone`, `gender`, `date_of_birth`, `department`, `year_of_study`, `semester`, `section`, `address`, `guardian_name`, `guardian_phone`, `admission_date`, `status`) VALUES
(1, 5, 'STU001', '1234567890', 'FEMALE', '2002-05-15', 'Computer Science', 3, 5, 'A', '123 Main St, New York', 'John Smith', '1234567891', '2022-08-01', 'ACTIVE'),
(2, 6, 'STU002', '2234567890', 'MALE', '2002-11-20', 'Computer Science', 3, 5, 'A', '456 Oak St, Boston', 'Mary Jones', '2234567891', '2022-08-01', 'ACTIVE'),
(3, 7, 'STU003', '3234567890', 'MALE', '2003-01-12', 'Computer Science', 2, 3, 'B', '789 Pine St, Chicago', 'Robert Brown', '3234567891', '2023-08-01', 'ACTIVE'),
(4, 8, 'STU004', '4234567890', 'MALE', '2001-07-30', 'Computer Science', 4, 7, 'A', '101 Elm St, Seattle', 'Susan Miller', '4234567891', '2021-08-01', 'ACTIVE'),
(5, 9, 'STU005', '5234567890', 'FEMALE', '2003-09-05', 'Electrical Engineering', 2, 3, 'A', '202 Maple St, Austin', 'Peter Green', '5234567891', '2023-08-01', 'ACTIVE'),
(6, 10, 'STU006', '6234567890', 'MALE', '2002-12-25', 'Electrical Engineering', 3, 5, 'B', '303 Cedar St, Dallas', 'Sarah Castle', '6234567891', '2022-08-01', 'ACTIVE'),
(7, 11, 'STU007', '7234567890', 'FEMALE', '2004-03-14', 'Computer Science', 1, 1, 'C', '404 Birch St, Miami', 'James Kelly', '7234567891', '2024-08-01', 'ACTIVE'),
(8, 12, 'STU008', '8234567890', 'MALE', '2000-10-10', 'Computer Science', 4, 8, 'A', '505 Walnut St, Denver', 'Linda Cavill', '8234567891', '2021-08-01', 'ACTIVE');

-- 4. Insert Courses (4 courses)
INSERT INTO `courses` (`id`, `course_code`, `course_name`, `description`, `department`, `semester`, `credits`, `total_classes`) VALUES
(1, 'CS301', 'Database Management Systems', 'Relational database systems, SQL, query execution, indexing and ACID transactions.', 'Computer Science', 5, 4, 40),
(2, 'CS302', 'Web Technologies', 'Full-stack software engineering including modern JavaScript, frontend frameworks, and Node.js APIs.', 'Computer Science', 5, 3, 30),
(3, 'CS201', 'Data Structures and Algorithms', 'Arrays, lists, trees, graphs, sorting, searching and computational complexity analyses.', 'Computer Science', 3, 4, 40),
(4, 'EE202', 'Network Theory', 'Fundamentals of network analysis, Laplace transforms, filters, and state variable representation.', 'Electrical Engineering', 3, 4, 40);

-- 5. Course Faculty Assignments
INSERT INTO `course_faculty` (`course_id`, `faculty_id`) VALUES
(1, 1), -- CS301 assigned to Dr. Alan Turing
(2, 2), -- CS302 assigned to Prof. Ada Lovelace
(3, 1), -- CS201 assigned to Dr. Alan Turing
(4, 3); -- EE202 assigned to Dr. Grace Hopper

-- 6. Enrollments (Some students enrolled in courses)
INSERT INTO `enrollments` (`student_id`, `course_id`, `status`) VALUES
(1, 1, 'ENROLLED'), -- Alice in CS301
(1, 2, 'ENROLLED'), -- Alice in CS302
(2, 1, 'ENROLLED'), -- Bob in CS301
(2, 2, 'ENROLLED'), -- Bob in CS302
(3, 3, 'ENROLLED'), -- Charlie in CS201
(4, 1, 'ENROLLED'), -- David in CS301 (Senior taking elective)
(5, 4, 'ENROLLED'), -- Eva in EE202
(6, 4, 'ENROLLED'); -- Frank in EE202

-- 7. Attendance Rows
INSERT INTO `attendance` (`student_id`, `course_id`, `attendance_date`, `status`, `marked_by`) VALUES
(1, 1, '2026-06-15', 'PRESENT', 1),
(1, 1, '2026-06-16', 'PRESENT', 1),
(1, 1, '2026-06-17', 'ABSENT', 1),
(2, 1, '2026-06-15', 'PRESENT', 1),
(2, 1, '2026-06-16', 'LATE', 1),
(2, 1, '2026-06-17', 'PRESENT', 1),
(1, 2, '2026-06-15', 'PRESENT', 2),
(2, 2, '2026-06-15', 'ABSENT', 2),
(3, 3, '2026-06-15', 'PRESENT', 1),
(5, 4, '2026-06-15', 'PRESENT', 3),
(6, 4, '2026-06-15', 'PRESENT', 3);

-- 8. Marks Rows
INSERT INTO `marks` (`student_id`, `course_id`, `exam_type`, `max_marks`, `obtained_marks`, `remarks`, `entered_by`) VALUES
(1, 1, 'MID', 50.00, 42.50, 'Excellent progress', 1),
(1, 1, 'ASSIGNMENT', 20.00, 18.00, 'Good documentation', 1),
(2, 1, 'MID', 50.00, 31.00, 'Need to improve query optimization section', 1),
(2, 1, 'ASSIGNMENT', 20.00, 12.50, 'Submitted late', 1),
(1, 2, 'MID', 50.00, 45.00, 'Top score', 2),
(2, 2, 'MID', 50.00, 22.00, 'Struggled with JS async concepts', 2),
(3, 3, 'MID', 50.00, 38.00, 'Solid logic skills', 1),
(5, 4, 'MID', 50.00, 40.00, 'Very active in lab', 3);

-- 9. Notices Rows
INSERT INTO `notices` (`title`, `content`, `audience`, `created_by`) VALUES
('Final Examinations Schedule', 'The end semester examination will commence from July 10, 2026. Please check the website for full schedules and seating plans.', 'ALL', 1),
('Research Grant Proposals Invitation', 'Faculty members are invited to submit proposals for the internal campus research grants. The deadline is June 30, 2026.', 'FACULTY', 1),
('Hostel Clearance Notice', 'All student residents must submit hostel clearance forms to the office before June 28, 2026 to avoid next semester registration holds.', 'STUDENTS', 1);
