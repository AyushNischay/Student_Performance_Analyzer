package com.gradegate.dao;

import com.gradegate.model.Exam;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.beans.factory.annotation.Autowired;

import java.sql.ResultSet;
import java.util.List;

@Repository
public class ExamDao {
  @Autowired JdbcTemplate jdbc;

  private String nextId() {
    Integer maxNum = jdbc.queryForObject(
      "SELECT COALESCE(MAX(CAST(SUBSTRING(id, 2) AS UNSIGNED)), 0) FROM exams",
      Integer.class
    );
    int next = (maxNum == null ? 0 : maxNum) + 1;
    String padded = String.format("%03d", next);
    return "E" + padded;
  }

  public int insert(Exam e) {
    if (e.getId() == null || e.getId().isEmpty()) e.setId(nextId());
    return jdbc.update("INSERT INTO exams (id,name,date,term,`class`,section,max_marks,weightage) VALUES (?,?,?,?,?,?,?,?)",
      e.getId(), e.getName(), java.sql.Date.valueOf(e.getDate()), e.getTerm(), e.getClazz(), e.getSection(), e.getMaxMarks(), e.getWeightage());
  }

  public int update(Exam e) {
    return jdbc.update("UPDATE exams SET name=?, date=?, term=?, `class`=?, section=?, max_marks=?, weightage=? WHERE id=?",
      e.getName(), java.sql.Date.valueOf(e.getDate()), e.getTerm(), e.getClazz(), e.getSection(), e.getMaxMarks(), e.getWeightage(), e.getId());
  }

  public Exam findById(String id) {
    List<Exam> list = jdbc.query("SELECT * FROM exams WHERE id=?",
      (ResultSet rs, int i) -> map(rs), id);
    return list.isEmpty() ? null : list.get(0);
  }

  public List<Exam> list(String clazz, String section, String term) {
    String sql = "SELECT * FROM exams WHERE 1=1";
    new Object(); // placeholder to keep params list aligned
    java.util.List<Object> params = new java.util.ArrayList<>();
    if (clazz != null && !clazz.isEmpty()) { sql += " AND `class`=?"; params.add(clazz); }
    if (section != null && !section.isEmpty()) { sql += " AND section=?"; params.add(section); }
    if (term != null && !term.isEmpty()) { sql += " AND term=?"; params.add(term); }
    sql += " ORDER BY date DESC";
    return jdbc.query(sql, (ResultSet rs, int i) -> map(rs), params.toArray());
  }

  private Exam map(ResultSet rs) throws java.sql.SQLException {
    Exam e = new Exam();
    e.setId(rs.getString("id"));
    e.setName(rs.getString("name"));
    e.setDate(rs.getDate("date").toString());
    e.setTerm(rs.getString("term"));
    e.setClazz(rs.getString("class"));
    e.setSection(rs.getString("section"));
    e.setMaxMarks(rs.getInt("max_marks"));
    Object w = rs.getObject("weightage");
    e.setWeightage(w == null ? null : ((Number) w).doubleValue());
    return e;
  }
}
