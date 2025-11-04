CREATE DATABASE IF NOT EXISTS gradegate;
USE gradegate;

CREATE TABLE IF NOT EXISTS students (
  id VARCHAR(16) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  dob DATE NOT NULL,
  blood_group VARCHAR(3) NOT NULL,
  address VARCHAR(255) NOT NULL,
  class VARCHAR(10) NOT NULL,
  roll_number VARCHAR(30) NOT NULL,
  section VARCHAR(5) NOT NULL,
  admission_date DATE NOT NULL,
  parent_name VARCHAR(100) NOT NULL,
  parent_contact VARCHAR(30) NOT NULL,
  status ENUM('active','inactive') NOT NULL,
  attendance INT NOT NULL,
  average_marks INT NOT NULL,
  rank_no INT NOT NULL,
  cgpa DECIMAL(3,1) NOT NULL
);

CREATE TABLE IF NOT EXISTS teachers (
  id VARCHAR(16) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  status ENUM('active','inactive') NOT NULL
);

CREATE TABLE IF NOT EXISTS teacher_subjects (
  teacher_id VARCHAR(16) NOT NULL,
  subject VARCHAR(80) NOT NULL,
  PRIMARY KEY(teacher_id, subject),
  FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS teacher_assignments (
  teacher_id VARCHAR(16) NOT NULL,
  code VARCHAR(10) NOT NULL,
  PRIMARY KEY(teacher_id, code),
  FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(16) PRIMARY KEY,
  email VARCHAR(120) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student','teacher','admin') NOT NULL,
  name VARCHAR(100) NOT NULL
);

-- Attendance: date-wise and subject-wise per student
CREATE TABLE IF NOT EXISTS attendance (
  date DATE NOT NULL,
  student_id VARCHAR(16) NOT NULL,
  subject VARCHAR(80) NOT NULL,
  status VARCHAR(10) NOT NULL,
  class VARCHAR(10),
  section VARCHAR(5),
  PRIMARY KEY (date, student_id, subject),
  INDEX idx_attendance_date (date),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- Exams metadata
CREATE TABLE IF NOT EXISTS exams (
  id VARCHAR(16) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  date DATE NOT NULL,
  term VARCHAR(40),
  class VARCHAR(10) NOT NULL,
  section VARCHAR(5),
  max_marks INT NOT NULL,
  weightage DECIMAL(5,2) DEFAULT NULL
);

-- Marks: per subject, per exam, per student
CREATE TABLE IF NOT EXISTS marks (
  exam_id VARCHAR(16) NOT NULL,
  student_id VARCHAR(16) NOT NULL,
  subject VARCHAR(80) NOT NULL,
  marks_obtained DECIMAL(7,2) NOT NULL,
  PRIMARY KEY (exam_id, student_id, subject),
  FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);
