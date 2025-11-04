package com.gradegate.dao;

import com.gradegate.model.Student;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCrypt;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.math.BigDecimal;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.transaction.annotation.Transactional;

@Repository
public class StudentDao {
  @Autowired JdbcTemplate jdbc;

  private Student map(ResultSet rs, int i) throws SQLException {
    Student s = new Student();
    s.setId(rs.getString("id"));
    s.setName(rs.getString("name"));
    s.setEmail(rs.getString("email"));
    s.setPhone(rs.getString("phone"));
    s.setDob(rs.getDate("dob").toLocalDate());
    s.setBloodGroup(rs.getString("blood_group"));
    s.setAddress(rs.getString("address"));
    s.setClazz(rs.getString("class"));
    s.setRollNumber(rs.getString("roll_number"));
    s.setSection(rs.getString("section"));
    s.setAdmissionDate(rs.getDate("admission_date").toLocalDate());
    s.setParentName(rs.getString("parent_name"));
    s.setParentContact(rs.getString("parent_contact"));
    s.setStatus(rs.getString("status"));
    s.setAttendance(rs.getInt("attendance"));
    s.setAverageMarks(rs.getInt("average_marks"));
    s.setRank(rs.getInt("rank_no"));
    s.setCgpa(rs.getBigDecimal("cgpa"));
    return s;
  }

  public List<Student> findAll() {
    return jdbc.query("SELECT * FROM students", this::map);
  }

  public Student findById(String id) {
    return jdbc.query(
      "SELECT * FROM students WHERE id=?",
      this::map,
      id
    ).stream().findFirst().orElse(null);
  }

  public Student findByEmail(String email) {
    return jdbc.query(
      "SELECT * FROM students WHERE email=?",
      this::map,
      email
    ).stream().findFirst().orElse(null);
  }

  private String nextId() {
    // Generate next ID like S001, S002 ...
    String num = jdbc.queryForObject(
      "SELECT LPAD(COALESCE(MAX(CAST(SUBSTRING(id,2) AS UNSIGNED))+1,1),3,'0') FROM students",
      String.class
    );
    return "S" + num;
  }

  public Student insert(Student s) {
    // Server-side defaults
    if (s.getId() == null || s.getId().isEmpty()) s.setId(nextId());
    if (s.getStatus() == null || s.getStatus().isEmpty()) s.setStatus("active");
    // int fields default to 0 in Java; ensure cgpa non-null
    if (s.getCgpa() == null) s.setCgpa(new BigDecimal("0.0"));

    // Provide safe defaults for required fields to avoid NOT NULL violations
    if (s.getName() == null) s.setName("");
    if (s.getEmail() == null) s.setEmail("");
    if (s.getPhone() == null) s.setPhone("");
    if (s.getDob() == null) s.setDob(java.time.LocalDate.now());
    if (s.getBloodGroup() == null) s.setBloodGroup("");
    if (s.getAddress() == null) s.setAddress("");
    if (s.getClazz() == null) s.setClazz("11");
    if (s.getRollNumber() == null) s.setRollNumber("RN-" + s.getId());
    if (s.getSection() == null) s.setSection("A");
    if (s.getAdmissionDate() == null) s.setAdmissionDate(java.time.LocalDate.now());
    if (s.getParentName() == null) s.setParentName("");
    if (s.getParentContact() == null) s.setParentContact("");
    // attendance/averageMarks/rank already default to 0 if unset

    jdbc.update("""
      INSERT INTO students (id,name,email,phone,dob,blood_group,address,class,roll_number,section,admission_date,parent_name,parent_contact,status,attendance,average_marks,rank_no,cgpa)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    """,
      s.getId(), s.getName(), s.getEmail(), s.getPhone(), java.sql.Date.valueOf(s.getDob()),
      s.getBloodGroup(), s.getAddress(), s.getClazz(), s.getRollNumber(), s.getSection(),
      java.sql.Date.valueOf(s.getAdmissionDate()), s.getParentName(), s.getParentContact(), s.getStatus(),
      s.getAttendance(), s.getAverageMarks(), s.getRank(), s.getCgpa());
    // Upsert corresponding user record for authentication
    String salt = BCrypt.gensalt(10);
    String hash = BCrypt.hashpw(s.getEmail(), salt);
    jdbc.update("""
      INSERT INTO users (id,email,password_hash,role,name)
      VALUES (?,?,?,?,?)
      ON DUPLICATE KEY UPDATE email=VALUES(email), role=VALUES(role), name=VALUES(name)
    """, s.getId(), s.getEmail(), hash, "student", s.getName());
    // Return the created record
    try {
      return jdbc.queryForObject("SELECT * FROM students WHERE id=?", this::map, s.getId());
    } catch (EmptyResultDataAccessException ex) {
      return s; // fallback
    }
  }

  public int update(Student s) {
    int rows = jdbc.update("""
      UPDATE students SET name=?, email=?, phone=?, dob=?, blood_group=?, address=?, class=?, roll_number=?, section=?, admission_date=?, parent_name=?, parent_contact=?, status=?, attendance=?, average_marks=?, rank_no=?, cgpa=?
      WHERE id=?
    """,
      s.getName(), s.getEmail(), s.getPhone(), java.sql.Date.valueOf(s.getDob()),
      s.getBloodGroup(), s.getAddress(), s.getClazz(), s.getRollNumber(), s.getSection(),
      java.sql.Date.valueOf(s.getAdmissionDate()), s.getParentName(), s.getParentContact(), s.getStatus(),
      s.getAttendance(), s.getAverageMarks(), s.getRank(), s.getCgpa(), s.getId());
    // Upsert corresponding user record for authentication
    String salt = BCrypt.gensalt(10);
    String hash = BCrypt.hashpw(s.getEmail(), salt);
    jdbc.update("""
      INSERT INTO users (id,email,password_hash,role,name)
      VALUES (?,?,?,?,?)
      ON DUPLICATE KEY UPDATE email=VALUES(email), role=VALUES(role), name=VALUES(name)
    """, s.getId(), s.getEmail(), hash, "student", s.getName());
    return rows;
  }

  @Transactional
  public int delete(String id) {
    // Remove dependent records first to avoid FK issues
    jdbc.update("DELETE FROM marks WHERE student_id=?", id);
    jdbc.update("DELETE FROM users WHERE id=?", id);
    return jdbc.update("DELETE FROM students WHERE id=?", id);
  }
}
