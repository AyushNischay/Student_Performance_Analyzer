package com.gradegate.dao;

import com.gradegate.model.MarksUpsertRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.Map;

@Repository
public class MarksDao {
  @Autowired JdbcTemplate jdbc;

  public void upsertMarks(MarksUpsertRequest req) {
    for (MarksUpsertRequest.StudentMark m : req.getEntries()) {
      jdbc.update(
        "INSERT INTO marks (exam_id, student_id, subject, marks_obtained) VALUES (?,?,?,?) " +
        "ON DUPLICATE KEY UPDATE marks_obtained=VALUES(marks_obtained)",
        req.getExamId(), m.getStudentId(), req.getSubject(), m.getMarksObtained()
      );
    }
  }

  public List<Map<String, Object>> findMarks(String studentId, String examId, String subject, String clazz, String section) {
    String sql = "SELECT m.exam_id, m.student_id, m.subject, m.marks_obtained, e.name AS exam_name, e.date, e.max_marks, e.term, e.class, e.section " +
                 "FROM marks m JOIN exams e ON e.id=m.exam_id WHERE 1=1";
    java.util.List<Object> params = new java.util.ArrayList<>();
    if (studentId != null && !studentId.isEmpty()) { sql += " AND m.student_id=?"; params.add(studentId); }
    if (examId != null && !examId.isEmpty()) { sql += " AND m.exam_id=?"; params.add(examId); }
    if (subject != null && !subject.isEmpty()) { sql += " AND m.subject=?"; params.add(subject); }
    if (clazz != null && !clazz.isEmpty()) { sql += " AND e.class=?"; params.add(clazz); }
    if (section != null && !section.isEmpty()) { sql += " AND e.section=?"; params.add(section); }
    sql += " ORDER BY e.date DESC, m.subject";
    return jdbc.queryForList(sql, params.toArray());
  }

  public List<Map<String, Object>> exportDetailed(String examId, String clazz, String section, String subject) {
    String sql = "SELECT e.date, e.name AS exam_name, e.term, e.class, e.section, m.student_id, s.name, s.roll_number, m.subject, m.marks_obtained, e.max_marks " +
                 "FROM marks m JOIN exams e ON e.id=m.exam_id JOIN students s ON s.id=m.student_id WHERE 1=1";
    java.util.List<Object> params = new java.util.ArrayList<>();
    if (examId != null && !examId.isEmpty()) { sql += " AND m.exam_id=?"; params.add(examId); }
    if (clazz != null && !clazz.isEmpty()) { sql += " AND e.class=?"; params.add(clazz); }
    if (section != null && !section.isEmpty()) { sql += " AND e.section=?"; params.add(section); }
    if (subject != null && !subject.isEmpty()) { sql += " AND m.subject=?"; params.add(subject); }
    sql += " ORDER BY s.roll_number ASC, m.subject";
    return jdbc.queryForList(sql, params.toArray());
  }

  public List<Map<String, Object>> analyticsSummary(String examId, String clazz, String section, String subject) {
    String sql = "SELECT m.subject, AVG(m.marks_obtained) AS avg_marks, e.max_marks, COUNT(*) AS count " +
                 "FROM marks m JOIN exams e ON e.id=m.exam_id WHERE 1=1";
    java.util.List<Object> params = new java.util.ArrayList<>();
    if (examId != null && !examId.isEmpty()) { sql += " AND m.exam_id=?"; params.add(examId); }
    if (clazz != null && !clazz.isEmpty()) { sql += " AND e.class=?"; params.add(clazz); }
    if (section != null && !section.isEmpty()) { sql += " AND e.section=?"; params.add(section); }
    if (subject != null && !subject.isEmpty()) { sql += " AND m.subject=?"; params.add(subject); }
    sql += " GROUP BY m.subject, e.max_marks ORDER BY m.subject";
    return jdbc.queryForList(sql, params.toArray());
  }

  public List<Map<String, Object>> atRiskMarks(String examId, String clazz, String section, String subject, Integer threshold) {
    String sql = "SELECT s.id AS student_id, s.name, s.class, s.section, m.subject, m.marks_obtained, e.max_marks, " +
                 "(m.marks_obtained*100.0/e.max_marks) AS percent " +
                 "FROM marks m JOIN exams e ON e.id=m.exam_id JOIN students s ON s.id=m.student_id WHERE 1=1";
    java.util.List<Object> params = new java.util.ArrayList<>();
    if (examId != null && !examId.isEmpty()) { sql += " AND m.exam_id=?"; params.add(examId); }
    if (clazz != null && !clazz.isEmpty()) { sql += " AND e.class=?"; params.add(clazz); }
    if (section != null && !section.isEmpty()) { sql += " AND e.section=?"; params.add(section); }
    if (subject != null && !subject.isEmpty()) { sql += " AND m.subject=?"; params.add(subject); }
    sql += " HAVING percent < ? ORDER BY percent ASC";
    params.add(threshold == null ? 40 : threshold);
    return jdbc.queryForList(sql, params.toArray());
  }

  public List<Map<String, Object>> subjectDistribution(String examId, String subject, String clazz, String section) {
    // Returns buckets with label and count
    String sql = "SELECT "+
                 "CASE "+
                 " WHEN (m.marks_obtained*100.0/e.max_marks) < 40 THEN '0-40' "+
                 " WHEN (m.marks_obtained*100.0/e.max_marks) < 60 THEN '40-60' "+
                 " WHEN (m.marks_obtained*100.0/e.max_marks) < 75 THEN '60-75' "+
                 " WHEN (m.marks_obtained*100.0/e.max_marks) < 90 THEN '75-90' "+
                 " ELSE '90-100' END AS bucket, COUNT(*) AS count "+
                 "FROM marks m JOIN exams e ON e.id=m.exam_id WHERE 1=1";
    java.util.List<Object> params = new java.util.ArrayList<>();
    if (examId != null && !examId.isEmpty()) { sql += " AND m.exam_id=?"; params.add(examId); }
    if (subject != null && !subject.isEmpty()) { sql += " AND m.subject=?"; params.add(subject); }
    if (clazz != null && !clazz.isEmpty()) { sql += " AND e.class=?"; params.add(clazz); }
    if (section != null && !section.isEmpty()) { sql += " AND e.section=?"; params.add(section); }
    sql += " GROUP BY bucket ORDER BY "+
           " CASE bucket WHEN '0-40' THEN 1 WHEN '40-60' THEN 2 WHEN '60-75' THEN 3 WHEN '75-90' THEN 4 ELSE 5 END";
    return jdbc.queryForList(sql, params.toArray());
  }
}
