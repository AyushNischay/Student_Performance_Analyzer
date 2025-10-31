INSERT INTO teachers (id, name, email, phone, status) VALUES
('T001','Alice Johnson','alice.johnson@example.com','+1-202-555-0101','active'),
('T002','Bob Smith','bob.smith@example.com','+1-202-555-0102','active')
ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), phone=VALUES(phone), status=VALUES(status);

INSERT INTO teacher_subjects (teacher_id, subject) VALUES
('T001','Mathematics'),
('T001','Physics'),
('T002','Chemistry')
ON DUPLICATE KEY UPDATE subject=VALUES(subject);

INSERT INTO teacher_assignments (teacher_id, code) VALUES
('T001','CSE101'),
('T002','PHY201')
ON DUPLICATE KEY UPDATE code=VALUES(code);

INSERT INTO students (
  id, name, email, phone, dob, blood_group, address, class, roll_number, section,
  admission_date, parent_name, parent_contact, status, attendance, average_marks, rank_no, cgpa
) VALUES
('S001','John Doe','john.doe@example.com','+1-202-555-0111','2010-01-01','O+','123 Main St, City','10','RN-1001','A','2024-06-01','Jane Doe','+1-202-555-0201','active',95,88,1,9.2),
('S002','Mary Jane','mary.jane@example.com','+1-202-555-0112','2010-05-12','A+','456 Park Ave, City','10','RN-1002','B','2024-06-01','Peter Jane','+1-202-555-0202','active',90,81,3,8.5)
ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), phone=VALUES(phone), dob=VALUES(dob), blood_group=VALUES(blood_group), address=VALUES(address), class=VALUES(class), roll_number=VALUES(roll_number), section=VALUES(section), admission_date=VALUES(admission_date), parent_name=VALUES(parent_name), parent_contact=VALUES(parent_contact), status=VALUES(status), attendance=VALUES(attendance), average_marks=VALUES(average_marks), rank_no=VALUES(rank_no), cgpa=VALUES(cgpa);

INSERT INTO users (id, email, password_hash, role, name) VALUES
('U001','admin@example.com','$2a$10$abcdefghijklmnopqrstuv1234567890abcdefghi','admin','Admin User'),
('U002','teacher@example.com','$2a$10$abcdefghijklmnopqrstuv1234567890abcdefghi','teacher','Teacher User')
ON DUPLICATE KEY UPDATE email=VALUES(email), password_hash=VALUES(password_hash), role=VALUES(role), name=VALUES(name);
