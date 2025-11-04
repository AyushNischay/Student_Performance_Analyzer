package com.gradegate.controller;

import com.gradegate.dao.AttendanceDao;
import com.gradegate.dao.MarksDao;
import com.gradegate.dao.UserDao;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {
  private final AttendanceDao attendanceDao;
  private final MarksDao marksDao;
  private final UserDao users;

  public AnalyticsController(AttendanceDao attendanceDao, MarksDao marksDao, UserDao users) {
    this.attendanceDao = attendanceDao;
    this.marksDao = marksDao;
    this.users = users;
  }

  private boolean isTeacherOrAdmin(String email) {
    if (email == null || email.isBlank()) return false;
    var opt = users.findByEmail(email);
    return opt.isPresent() && ("teacher".equalsIgnoreCase(opt.get().getRole()) || "admin".equalsIgnoreCase(opt.get().getRole()));
  }

  @GetMapping("/attendance/class-summary")
  public ResponseEntity<List<Map<String, Object>>> attendanceClassSummary(
      @RequestHeader(value = "X-Email", required = false) String email,
      @RequestParam("from") String from,
      @RequestParam("to") String to) {
    if (!isTeacherOrAdmin(email)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    var rows = attendanceDao.attendanceClassSummary(from, to);
    return ResponseEntity.ok(rows);
  }

  @GetMapping("/marks/summary")
  public ResponseEntity<List<Map<String, Object>>> marksSummary(
      @RequestHeader(value = "X-Email", required = false) String email,
      @RequestParam(value = "examId", required = false) String examId,
      @RequestParam(value = "class", required = false) String clazz,
      @RequestParam(value = "section", required = false) String section,
      @RequestParam(value = "subject", required = false) String subject) {
    if (!isTeacherOrAdmin(email)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    var rows = marksDao.analyticsSummary(examId, clazz, section, subject);
    return ResponseEntity.ok(rows);
  }

  @GetMapping("/attendance/at-risk")
  public ResponseEntity<List<Map<String, Object>>> attendanceAtRisk(
      @RequestHeader(value = "X-Email", required = false) String email,
      @RequestParam("from") String from,
      @RequestParam("to") String to,
      @RequestParam(value = "threshold", required = false) Integer threshold,
      @RequestParam(value = "class", required = false) String clazz,
      @RequestParam(value = "section", required = false) String section) {
    if (!isTeacherOrAdmin(email)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    var rows = attendanceDao.attendanceAtRisk(from, to, threshold, clazz, section);
    return ResponseEntity.ok(rows);
  }

  @GetMapping("/marks/at-risk")
  public ResponseEntity<List<Map<String, Object>>> marksAtRisk(
      @RequestHeader(value = "X-Email", required = false) String email,
      @RequestParam(value = "examId", required = false) String examId,
      @RequestParam(value = "class", required = false) String clazz,
      @RequestParam(value = "section", required = false) String section,
      @RequestParam(value = "subject", required = false) String subject,
      @RequestParam(value = "threshold", required = false) Integer threshold) {
    if (!isTeacherOrAdmin(email)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    var rows = marksDao.atRiskMarks(examId, clazz, section, subject, threshold);
    return ResponseEntity.ok(rows);
  }

  @GetMapping("/marks/distribution")
  public ResponseEntity<List<Map<String, Object>>> marksDistribution(
      @RequestHeader(value = "X-Email", required = false) String email,
      @RequestParam(value = "examId", required = false) String examId,
      @RequestParam(value = "subject", required = false) String subject,
      @RequestParam(value = "class", required = false) String clazz,
      @RequestParam(value = "section", required = false) String section) {
    if (!isTeacherOrAdmin(email)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    var rows = marksDao.subjectDistribution(examId, subject, clazz, section);
    return ResponseEntity.ok(rows);
  }
}
