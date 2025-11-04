package com.gradegate.dao;

import com.gradegate.model.AttendanceRecord;
import com.gradegate.model.AttendanceRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.beans.factory.annotation.Autowired;

import jakarta.annotation.PostConstruct;
import java.sql.ResultSet;
import java.util.List;
import java.util.Map;

@Repository
public class AttendanceDao {
  @Autowired JdbcTemplate jdbc;

  @PostConstruct
  public void init() {
    jdbc.execute("""
      CREATE TABLE IF NOT EXISTS attendance (
        date DATE NOT NULL,
        student_id VARCHAR(20) NOT NULL,
        subject VARCHAR(80) NOT NULL,
        status VARCHAR(10) NOT NULL,
        class VARCHAR(10),
        section VARCHAR(5),
        PRIMARY KEY (date, student_id, subject),
        INDEX idx_attendance_date (date)
      )
    """);
    try { jdbc.execute("ALTER TABLE attendance ADD COLUMN class VARCHAR(10)"); } catch (Exception ignore) {}
    try { jdbc.execute("ALTER TABLE attendance ADD COLUMN section VARCHAR(5)"); } catch (Exception ignore) {}
    try { jdbc.execute("ALTER TABLE attendance ADD COLUMN subject VARCHAR(80) NOT NULL"); } catch (Exception ignore) {}
    try { jdbc.execute("ALTER TABLE attendance DROP PRIMARY KEY, ADD PRIMARY KEY(date, student_id, subject)"); } catch (Exception ignore) {}
  }

  public void save(AttendanceRequest req) {
    // Upsert each record for the given date
    for (AttendanceRecord r : req.getRecords()) {
      String subj = r.getSubject() == null ? "General" : r.getSubject();
      jdbc.update("""
        INSERT INTO attendance (date, student_id, subject, status)
        VALUES (?,?,?,?)
        ON DUPLICATE KEY UPDATE status=VALUES(status)
      """, java.sql.Date.valueOf(req.getDate()), r.getStudentId(), subj, r.getStatus());
      // Also store class/section snapshot for faster reads
      jdbc.update("""
        UPDATE attendance a JOIN students s ON s.id=a.student_id
        SET a.class=s.class, a.section=s.section
        WHERE a.date=? AND a.student_id=? AND a.subject=?
      """, java.sql.Date.valueOf(req.getDate()), r.getStudentId(), subj);
    }
  }

  public List<AttendanceRecord> findByDate(String date) {
    return jdbc.query(
      "SELECT student_id, subject, status FROM attendance WHERE date=?",
      (ResultSet rs, int i) -> new AttendanceRecord(rs.getString("student_id"), rs.getString("subject"), rs.getString("status")),
      java.sql.Date.valueOf(date)
    );
  }

  public List<AttendanceRecord> findByDateAndClass(String date, String clazz, String section) {
    String baseSql = "SELECT student_id, subject, status FROM attendance WHERE date=? AND class=?";
    if (section != null) {
      return jdbc.query(baseSql + " AND section=?",
        (ResultSet rs, int i) -> new AttendanceRecord(rs.getString("student_id"), rs.getString("subject"), rs.getString("status")),
        java.sql.Date.valueOf(date), clazz, section);
    } else {
      return jdbc.query(baseSql,
        (ResultSet rs, int i) -> new AttendanceRecord(rs.getString("student_id"), rs.getString("subject"), rs.getString("status")),
        java.sql.Date.valueOf(date), clazz);
    }
  }

  public List<AttendanceRecord> findByDateAndSubject(String date, String subject, String clazz, String section) {
    String baseSql = "SELECT student_id, subject, status FROM attendance WHERE date=? AND subject=?";
    if (clazz != null && !clazz.isEmpty()) baseSql += " AND class='" + clazz + "'";
    if (section != null && !section.isEmpty()) baseSql += " AND section='" + section + "'";
    final String sql = baseSql;
    return jdbc.query(sql,
      (ResultSet rs, int i) -> new AttendanceRecord(rs.getString("student_id"), rs.getString("subject"), rs.getString("status")),
      java.sql.Date.valueOf(date), subject
    );
  }

  public List<Map<String, Object>> exportDetailed(String date, String clazz, String section, String subject) {
    String sql = """
      SELECT a.date, a.student_id, s.name, s.roll_number, COALESCE(a.class, s.class) AS class, COALESCE(a.section, s.section) AS section, a.subject, a.status
      FROM attendance a
      JOIN students s ON s.id = a.student_id
      WHERE a.date=?
    """;
    if (subject != null && !subject.isEmpty()) {
      sql += " AND a.subject=?";
    }
    if (clazz != null && !clazz.isEmpty()) {
      sql += " AND COALESCE(a.class, s.class)=?";
      if (section != null && !section.isEmpty()) {
        sql += " AND COALESCE(a.section, s.section)=?";
        if (subject != null && !subject.isEmpty()) {
          return jdbc.queryForList(sql, java.sql.Date.valueOf(date), subject, clazz, section);
        } else {
          return jdbc.queryForList(sql, java.sql.Date.valueOf(date), clazz, section);
        }
      } else {
        if (subject != null && !subject.isEmpty()) {
          return jdbc.queryForList(sql, java.sql.Date.valueOf(date), subject, clazz);
        } else {
          return jdbc.queryForList(sql, java.sql.Date.valueOf(date), clazz);
        }
      }
    }
    if (subject != null && !subject.isEmpty()) {
      return jdbc.queryForList(sql, java.sql.Date.valueOf(date), subject);
    }
    return jdbc.queryForList(sql, java.sql.Date.valueOf(date));
  }

  public List<Map<String, Object>> studentSubjectSummary(String studentId) {
    String sql = """
      SELECT subject, SUM(CASE WHEN status='present' THEN 1 ELSE 0 END) AS present,
             COUNT(*) AS total
      FROM attendance
      WHERE student_id=?
      GROUP BY subject
    """;
    return jdbc.queryForList(sql, studentId);
  }

  public List<Map<String, Object>> attendanceClassSummary(String fromDate, String toDate) {
    String sql = """
      SELECT COALESCE(a.class, s.class) AS class,
             COALESCE(a.section, s.section) AS section,
             SUM(CASE WHEN a.status='present' THEN 1 ELSE 0 END) AS present,
             COUNT(*) AS total
      FROM attendance a
      JOIN students s ON s.id = a.student_id
      WHERE a.date BETWEEN ? AND ?
      GROUP BY COALESCE(a.class, s.class), COALESCE(a.section, s.section)
      ORDER BY class, section
    """;
    return jdbc.queryForList(sql, java.sql.Date.valueOf(fromDate), java.sql.Date.valueOf(toDate));
  }

  public List<Map<String, Object>> attendanceAtRisk(String fromDate, String toDate, Integer threshold,
                                                    String clazz, String section) {
    StringBuilder sql = new StringBuilder();
    sql.append("SELECT s.id AS student_id, s.name, s.class, s.section, ");
    sql.append("SUM(CASE WHEN a.status='present' THEN 1 ELSE 0 END) AS present, COUNT(*) AS total ");
    sql.append("FROM attendance a JOIN students s ON s.id=a.student_id ");
    sql.append("WHERE a.date BETWEEN ? AND ? ");
    java.util.List<Object> params = new java.util.ArrayList<>();
    params.add(java.sql.Date.valueOf(fromDate));
    params.add(java.sql.Date.valueOf(toDate));
    if (clazz != null && !clazz.isEmpty()) { sql.append("AND COALESCE(a.class, s.class)=? "); params.add(clazz); }
    if (section != null && !section.isEmpty()) { sql.append("AND COALESCE(a.section, s.section)=? "); params.add(section); }
    sql.append("GROUP BY s.id, s.name, s.class, s.section HAVING (SUM(CASE WHEN a.status='present' THEN 1 ELSE 0 END)*100.0/COUNT(*)) < ? ");
    params.add(threshold == null ? 75 : threshold);
    sql.append("ORDER BY (SUM(CASE WHEN a.status='present' THEN 1 ELSE 0 END)*100.0/COUNT(*)) ASC");
    return jdbc.queryForList(sql.toString(), params.toArray());
  }
}
