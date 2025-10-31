package com.gradegate.dao;

import com.gradegate.model.Student;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.beans.factory.annotation.Autowired;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;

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

  public int insert(Student s) {
    int rows = jdbc.update("""
      INSERT INTO students (id,name,email,phone,dob,blood_group,address,class,roll_number,section,admission_date,parent_name,parent_contact,status,attendance,average_marks,rank_no,cgpa)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    """,
      s.getId(), s.getName(), s.getEmail(), s.getPhone(), java.sql.Date.valueOf(s.getDob()),
      s.getBloodGroup(), s.getAddress(), s.getClazz(), s.getRollNumber(), s.getSection(),
      java.sql.Date.valueOf(s.getAdmissionDate()), s.getParentName(), s.getParentContact(), s.getStatus(),
      s.getAttendance(), s.getAverageMarks(), s.getRank(), s.getCgpa());
    // Upsert corresponding user record for authentication
    jdbc.update("""
      INSERT INTO users (id,email,password_hash,role,name)
      VALUES (?,?,?,?,?)
      ON DUPLICATE KEY UPDATE email=VALUES(email), role=VALUES(role), name=VALUES(name)
    """, s.getId(), s.getEmail(), "", "student", s.getName());
    return rows;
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
    jdbc.update("""
      INSERT INTO users (id,email,password_hash,role,name)
      VALUES (?,?,?,?,?)
      ON DUPLICATE KEY UPDATE email=VALUES(email), role=VALUES(role), name=VALUES(name)
    """, s.getId(), s.getEmail(), "", "student", s.getName());
    return rows;
  }

  public int delete(String id) {
    return jdbc.update("DELETE FROM students WHERE id=?", id);
  }
}
