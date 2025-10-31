package com.gradegate.dao;

import com.gradegate.model.Teacher;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.beans.factory.annotation.Autowired;
import java.util.List;

@Repository
public class TeacherDao {
  @Autowired JdbcTemplate jdbc;

  public List<Teacher> findAll() {
    List<Teacher> teachers = jdbc.query("SELECT * FROM teachers", (rs, i) -> {
      Teacher t = new Teacher();
      t.setId(rs.getString("id"));
      t.setName(rs.getString("name"));
      t.setEmail(rs.getString("email"));
      t.setPhone(rs.getString("phone"));
      t.setStatus(rs.getString("status"));
      return t;
    });
    for (Teacher t : teachers) {
      t.setSubjects(jdbc.query("SELECT subject FROM teacher_subjects WHERE teacher_id=?", (rs, i) -> rs.getString(1), t.getId()));
      t.setAssignments(jdbc.query("SELECT code FROM teacher_assignments WHERE teacher_id=?", (rs, i) -> rs.getString(1), t.getId()));
    }
    return teachers;
  }

  public int insert(Teacher t) {
    int rows = jdbc.update("INSERT INTO teachers (id,name,email,phone,status) VALUES (?,?,?,?,?)",
      t.getId(), t.getName(), t.getEmail(), t.getPhone(), t.getStatus());
    if (t.getSubjects() != null) {
      t.getSubjects().forEach(s ->
        jdbc.update("INSERT INTO teacher_subjects (teacher_id, subject) VALUES (?,?)", t.getId(), s));
    }
    if (t.getAssignments() != null) {
      t.getAssignments().forEach(a ->
        jdbc.update("INSERT INTO teacher_assignments (teacher_id, code) VALUES (?,?)", t.getId(), a));
    }
    // Upsert user account for authentication
    jdbc.update(
      "INSERT INTO users (id,email,password_hash,role,name) " +
      "VALUES (?,?,?,?,?) " +
      "ON DUPLICATE KEY UPDATE email=VALUES(email),role=VALUES(role), name=VALUES(name)",
      t.getId(), t.getEmail(), "", "teacher", t.getName());
    return rows;
  }

  public int update(Teacher t) {
    int rows = jdbc.update("UPDATE teachers SET name=?, email=?, phone=?, status=? WHERE id=?",
      t.getName(), t.getEmail(), t.getPhone(), t.getStatus(), t.getId());
    jdbc.update("DELETE FROM teacher_subjects WHERE teacher_id=?", t.getId());
    jdbc.update("DELETE FROM teacher_assignments WHERE teacher_id=?", t.getId());
    if (t.getSubjects() != null) {
      t.getSubjects().forEach(s ->
        jdbc.update("INSERT INTO teacher_subjects (teacher_id, subject) VALUES (?,?)", t.getId(), s));
    }
    if (t.getAssignments() != null) {
      t.getAssignments().forEach(a ->
        jdbc.update("INSERT INTO teacher_assignments (teacher_id, code) VALUES (?,?)", t.getId(), a));
    }
    // Upsert user account for authentication
    jdbc.update(
      "INSERT INTO users (id,email,password_hash,role,name) " +
      "VALUES (?,?,?,?,?) " +
      "ON DUPLICATE KEY UPDATE email=VALUES(email), role=VALUES(role), name=VALUES(name)",
      t.getId(), t.getEmail(), null, "teacher", t.getName());
    return rows;
  }

  public int delete(String id) {
    jdbc.update("DELETE FROM teacher_subjects WHERE teacher_id=?", id);
    jdbc.update("DELETE FROM teacher_assignments WHERE teacher_id=?", id);
    return jdbc.update("DELETE FROM teachers WHERE id=?", id);
  }
}